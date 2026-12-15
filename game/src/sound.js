// Tiny press-room synth. No audio files, no network.
let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensureContext() {
  if (context) return context;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  } catch (error) {
    context = null;
  }
  return context;
}

function tone(freq, seconds, type, gainValue, when) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + (when || 0));
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + (when || 0) + seconds
  );
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + (when || 0));
  osc.stop(ctx.currentTime + (when || 0) + seconds + 0.02);
}

export function stampSound() {
  tone(150, 0.12, "square", 0.16, 0);
  tone(620, 0.16, "sine", 0.12, 0.05);
}

export function blotSound() {
  tone(110, 0.22, "sawtooth", 0.1, 0);
}

export function loupeSound() {
  tone(880, 0.14, "sine", 0.08, 0);
  tone(1174, 0.18, "sine", 0.08, 0.09);
}

export function savedSound() {
  [523, 659, 784, 1046].forEach((freq, i) => {
    tone(freq, 0.22, "triangle", 0.12, i * 0.11);
  });
}
