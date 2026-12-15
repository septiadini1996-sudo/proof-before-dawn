// Shift progress in local storage, guarded so hosting rules hold.
const KEY = "proof-before-dawn-progress-v1";

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { stars: {}, best: {}, savedSheets: 0 };
    const parsed = JSON.parse(raw);
    return {
      stars: parsed.stars || {},
      best: parsed.best || {},
      savedSheets: parsed.savedSheets || 0,
    };
  } catch (error) {
    return { stars: {}, best: {}, savedSheets: 0 };
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch (error) {
    // Storage may be unavailable; the shift still plays.
  }
}

export function recordResult(progress, posterKey, stars, seconds, saved) {
  const oldStars = progress.stars[posterKey] || 0;
  if (stars > oldStars) progress.stars[posterKey] = stars;
  const oldBest = progress.best[posterKey];
  if (!oldBest || seconds < oldBest) progress.best[posterKey] = seconds;
  progress.savedSheets += saved;
  saveProgress(progress);
  return progress;
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((sum, n) => sum + n, 0);
}
