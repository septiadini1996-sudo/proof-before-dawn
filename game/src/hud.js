// DOM HUD: seven elements on the cover, never drawn in canvas.
import { kindById } from "./fault-kinds.js";

export function buildHud(root) {
  root.innerHTML = "";
  const make = (id, className) => {
    const el = document.createElement("div");
    el.id = id;
    el.className = className;
    root.appendChild(el);
    return el;
  };
  const hud = {
    counter: make("hud-counter", "hud-counter"),
    saved: make("hud-saved", "hud-saved"),
    banner: make("hud-banner", "hud-banner"),
    stack: make("hud-stack", "hud-stack"),
    caption: make("hud-caption", "hud-caption"),
    plan: make("hud-plan", "hud-plan"),
    loupe: make("hud-loupe", "hud-loupe"),
    overlay: make("hud-overlay", "hud-overlay"),
  };
  hud.stack.innerHTML =
    '<div class="stack-line"></div><div class="stack-fill"></div>' +
    '<div class="stack-label">SPOILAGE STACK</div>' +
    '<div class="stack-red">RED LINE</div>';
  hud.loupe.innerHTML =
    '<span class="loupe-ring"></span><span class="loupe-word">HINT</span>' +
    '<span class="loupe-dots"></span>';
  return hud;
}

export function planText(faults, found) {
  const counts = new Map();
  faults.forEach((fault) => {
    if (found.has(fault.index)) return;
    counts.set(fault.kind, (counts.get(fault.kind) || 0) + 1);
  });
  const parts = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([kind, n]) => n + " " + kindById(kind).short);
  const extra = counts.size - parts.length;
  let text = "NEXT: " + parts.join(" · ");
  if (extra > 0) text += " · +" + extra + " kinds";
  return text;
}

export function updateHud(hud, state) {
  const total = state.activeFaults.length;
  const foundCount = state.activeFaults.filter((f) =>
    state.found.has(f.index)
  ).length;
  hud.counter.textContent =
    "FOUND " + foundCount + " · " + (total - foundCount) + " LEFT";
  hud.saved.textContent = "SAVED " + state.saved;
  hud.banner.textContent =
    "Stamp every fault. Save the run before the stack hits the line.";
  const fill = hud.stack.querySelector(".stack-fill");
  const fraction = Math.max(0, Math.min(1, state.stackFraction));
  fill.style.height = Math.round(fraction * 100) + "%";
  hud.caption.textContent = state.caption || "";
  hud.plan.textContent =
    state.mode === "rush" ? "" : planText(state.activeFaults, state.found);
  const dots = hud.loupe.querySelector(".loupe-dots");
  dots.textContent = "●".repeat(state.loupes) + "○".repeat(3 - state.loupes);
  hud.loupe.title = "Loupe hints left";
}

export function showOverlay(hud, title, body, buttonLabel) {
  hud.overlay.innerHTML = "";
  const card = document.createElement("div");
  card.className = "overlay-card";
  const h = document.createElement("div");
  h.className = "overlay-title";
  h.textContent = title;
  const p = document.createElement("div");
  p.className = "overlay-body";
  p.textContent = body;
  card.appendChild(h);
  card.appendChild(p);
  if (buttonLabel) {
    const button = document.createElement("button");
    button.className = "overlay-button";
    button.textContent = buttonLabel;
    button.id = "overlay-button";
    card.appendChild(button);
  }
  hud.overlay.appendChild(card);
  hud.overlay.style.display = "flex";
  return hud.overlay.querySelector("#overlay-button");
}

export function hideOverlay(hud) {
  hud.overlay.style.display = "none";
  hud.overlay.innerHTML = "";
}
