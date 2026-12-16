// Press consequence: the hunt and the press are one system.
//
// Every fault stamped does three visible things at once, in both panels
// identically, so the only panel differences remain the planted faults:
//   1. a sheet is saved and flies to the SAVED counter,
//   2. the spoilage band at the foot of the poster recedes and the
//      spoilage stack in the HUD drops,
//   3. the dawn gate shutter over the poster lifts toward opening.
// The stakes are printed in the banner as one chain the jury can repeat:
// stamp a fault -> sheet saved -> spoilage back -> dawn gate opens.

const PRESS_PANELS = [
  { x: 32, y: 154, w: 592, h: 442 },
  { x: 656, y: 154, w: 592, h: 442 },
];
const PRESS_BANNER =
  "Every stamp saves a sheet, pushes spoilage back, and opens the dawn gate.";

function pressRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function pressPill(ctx, cx, cy, text, fill, ink) {
  ctx.save();
  ctx.font = "700 13px system-ui, sans-serif";
  const w = Math.ceil(ctx.measureText(text).width) + 22;
  const h = 22;
  pressRoundRect(ctx, cx - w / 2, cy - h / 2, w, h, 11);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(43, 24, 64, 0.85)";
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
  return w;
}

function pressDrawGate(ctx, panel, found, total, pulse) {
  const innerX = panel.x + 10;
  const innerY = panel.y + 10;
  const innerW = panel.w - 20;
  const innerH = panel.h - 20;
  const p = total > 0 ? found / total : 0;
  const shutterH = Math.round(8 + (1 - p) * 64);

  ctx.save();
  ctx.beginPath();
  ctx.rect(innerX, innerY, innerW, innerH);
  ctx.clip();

  // Dawn light spilling under the lifting shutter, longer with each stamp.
  if (found > 0) {
    const cx = innerX + innerW / 2;
    const rayLen = 46 + p * 130;
    ctx.fillStyle = `rgba(255, 198, 58, ${0.10 + p * 0.13 + pulse * 0.08})`;
    for (const spread of [-0.62, -0.31, 0, 0.31, 0.62]) {
      ctx.beginPath();
      ctx.moveTo(cx, innerY + shutterH);
      ctx.lineTo(cx + spread * innerW * 0.72 - 26, innerY + shutterH + rayLen);
      ctx.lineTo(cx + spread * innerW * 0.72 + 26, innerY + shutterH + rayLen);
      ctx.closePath();
      ctx.fill();
    }
  }

  // The shutter itself: plum slats, gold rail, rivets. It lifts as the
  // found count rises, so the scene visibly opens toward dawn.
  const grad = ctx.createLinearGradient(0, innerY, 0, innerY + shutterH);
  grad.addColorStop(0, "#160a2e");
  grad.addColorStop(1, "#2b1840");
  ctx.fillStyle = grad;
  ctx.fillRect(innerX, innerY, innerW, shutterH);
  ctx.strokeStyle = "rgba(255, 246, 220, 0.20)";
  ctx.lineWidth = 2;
  for (let x = innerX + 24; x < innerX + innerW; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, innerY + 3);
    ctx.lineTo(x, innerY + shutterH - 8);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffc63a";
  ctx.fillRect(innerX, innerY + shutterH - 7, innerW, 7);
  ctx.fillStyle = "#2b1840";
  for (let x = innerX + 18; x < innerX + innerW; x += 54) {
    ctx.beginPath();
    ctx.arc(x, innerY + shutterH - 3.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  pressPill(
    ctx,
    innerX + innerW / 2,
    innerY + shutterH + 15,
    `DAWN GATE ${found}/${total} OPEN · STAMP → SAVED → OPEN`,
    "#fff6dc",
    "#2b1840",
  );
  ctx.restore();
}

function pressDrawSpoilage(ctx, panel, found, total) {
  const innerX = panel.x + 10;
  const innerY = panel.y + 10;
  const innerW = panel.w - 20;
  const innerH = panel.h - 20;
  const left = Math.max(0, total - found);
  const bandH = Math.round(5 + (total > 0 ? left / total : 0) * 20);
  const bandY = innerY + innerH - bandH;

  ctx.save();
  ctx.beginPath();
  ctx.rect(innerX, innerY, innerW, innerH);
  ctx.clip();
  ctx.fillStyle = "rgba(196, 30, 58, 0.88)";
  ctx.fillRect(innerX, bandY, innerW, bandH);
  ctx.strokeStyle = "rgba(255, 246, 220, 0.55)";
  ctx.lineWidth = 5;
  for (let x = innerX - bandH; x < innerX + innerW; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, innerY + innerH);
    ctx.lineTo(x + bandH, bandY);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff6dc";
  ctx.fillRect(innerX, bandY, innerW, 3);
  if (left > 0) {
    pressPill(
      ctx,
      innerX + 86,
      bandY - 14,
      `SPOILAGE ↓ ${left} LEFT`,
      "#c41e3a",
      "#fff6dc",
    );
  } else {
    pressPill(ctx, innerX + 86, bandY - 14, "SPOILAGE GONE", "#178a6c", "#fff6dc");
  }
  ctx.restore();
}

function pressDrawFlyingSheet(ctx, t) {
  // One saved sheet flies from the spoilage stack to the SAVED counter.
  const fromX = 640;
  const fromY = 646;
  const toX = 1118;
  const toY = 46;
  const ease = 1 - Math.pow(1 - t, 3);
  const x = fromX + (toX - fromX) * ease;
  const y = fromY + (toY - fromY) * ease - Math.sin(t * Math.PI) * 90;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((t - 0.5) * 0.7);
  ctx.globalAlpha = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
  pressRoundRect(ctx, -30, -20, 60, 40, 5);
  ctx.fillStyle = "#fff6dc";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#2b1840";
  ctx.stroke();
  ctx.strokeStyle = "rgba(43, 24, 64, 0.45)";
  ctx.lineWidth = 3;
  for (const dy of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.moveTo(-20, dy);
    ctx.lineTo(20, dy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(17, -11, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#ffc63a";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#2b1840";
  ctx.stroke();
  ctx.fillStyle = "#2b1840";
  ctx.font = "800 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✓", 17, -10);
  ctx.restore();
}

function pressConsequenceBoot() {
  const room = document.getElementById("press-room");
  const counter = document.getElementById("hud-counter");
  const banner = document.getElementById("hud-banner");
  const saved = document.getElementById("hud-saved");
  const lastFind = document.getElementById("last-find");
  if (!room || !counter) return;

  const layer = document.createElement("canvas");
  layer.width = 1280;
  layer.height = 800;
  layer.setAttribute("aria-label", "Each stamp saves a sheet, pushes spoilage back, and opens the dawn gate");
  layer.style.position = "absolute";
  layer.style.left = "0";
  layer.style.top = "0";
  layer.style.width = "1280px";
  layer.style.height = "800px";
  layer.style.zIndex = "4";
  layer.style.pointerEvents = "none";
  room.appendChild(layer);
  const ctx = layer.getContext("2d");

  let lastFound = null;
  let flyStart = -1;
  let pulseStart = -1;

  function huntVisible() {
    if (!counter.offsetParent) return false;
    if (lastFind && getComputedStyle(lastFind).display === "none") return false;
    return /FOUND\s+\d+/.test(counter.textContent || "");
  }

  function frame(now) {
    ctx.clearRect(0, 0, 1280, 800);
    if (huntVisible()) {
      const match = /FOUND\s+(\d+)\s*·\s*(\d+)\s*LEFT/.exec(counter.textContent || "");
      if (match) {
        const found = Number(match[1]);
        const total = found + Number(match[2]);
        if (lastFound !== null && found > lastFound) {
          flyStart = now;
          pulseStart = now;
          if (saved) {
            saved.style.transition = "transform 180ms ease-out";
            saved.style.transform = "scale(1.14)";
            setTimeout(() => { saved.style.transform = "scale(1)"; }, 190);
          }
        }
        lastFound = found;

        if (banner && banner.textContent !== PRESS_BANNER) {
          banner.textContent = PRESS_BANNER;
        }

        // The HUD spoilage stack drops with every stamp: the hunt buys
        // the press room back, visibly, one sheet at a time.
        const fill = document.querySelector("#hud-stack .stack-fill");
        if (fill) {
          fill.style.transformOrigin = "bottom";
          fill.style.transform = `scaleY(${Math.max(0.5, 1 - found * 0.04)})`;
        }

        const pulse = pulseStart > 0 ? Math.max(0, 1 - (now - pulseStart) / 650) : 0;
        for (const panel of PRESS_PANELS) {
          pressDrawGate(ctx, panel, found, total, pulse);
          pressDrawSpoilage(ctx, panel, found, total);
        }
        if (flyStart > 0) {
          const t = (now - flyStart) / 780;
          if (t < 1) pressDrawFlyingSheet(ctx, t);
          else flyStart = -1;
        }
      }
    } else {
      lastFound = null;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", pressConsequenceBoot);
} else {
  pressConsequenceBoot();
}
