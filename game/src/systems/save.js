// localStorage save: unlocks, per-level medals and best payout.
import { SAVE_KEY, COUNTS } from '../config.js';

function storage() {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch (err) {
    // Storage can be blocked in private or headless contexts; the game still runs unsaved.
  }
  return null;
}

export function defaultSave() {
  return { version: 1, unlocked: 1, levels: {}, totalRuns: 0 };
}

export function loadSave() {
  const store = storage();
  if (!store) return defaultSave();
  try {
    const raw = store.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return defaultSave();
    return {
      version: 1,
      unlocked: Math.max(1, Math.min(COUNTS.levels, parsed.unlocked || 1)),
      levels: parsed.levels || {},
      totalRuns: parsed.totalRuns || 0,
    };
  } catch (err) {
    return defaultSave();
  }
}

export function writeSave(save) {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch (err) {
    return false;
  }
}

export function recordRun(save, levelId, result) {
  const key = String(levelId);
  const prev = save.levels[key] || { medals: [false, false, false], bestTime: null, bestPayout: 0, grade: 'C', peakSeen: 100, plays: 0 };
  const medals = prev.medals.map((m, i) => m || !!result.medals[i]);
  const rec = {
    medals,
    bestTime: prev.bestTime == null ? result.time : Math.min(prev.bestTime, result.time),
    bestPayout: Math.max(prev.bestPayout || 0, result.payout),
    grade: betterGrade(prev.grade, result.grade),
    peakSeen: prev.plays > 0 ? Math.min(prev.peakSeen ?? 100, result.peakSeen) : result.peakSeen,
    plays: (prev.plays || 0) + 1,
  };
  save.levels[key] = rec;
  save.totalRuns += 1;
  if (result.escaped) {
    save.unlocked = Math.max(save.unlocked, Math.min(COUNTS.levels, levelId + 1));
  }
  writeSave(save);
  return rec;
}

const GRADE_ORDER = { C: 0, B: 1, A: 2, S: 3 };
export function betterGrade(a, b) {
  return (GRADE_ORDER[b] ?? 0) > (GRADE_ORDER[a] ?? 0) ? b : a;
}

export function resetSave() {
  const fresh = defaultSave();
  writeSave(fresh);
  return fresh;
}

export function isUnlocked(save, levelId) {
  return levelId <= save.unlocked;
}

export function levelRecord(save, levelId) {
  return save.levels[String(levelId)] || null;
}

export function totalMedalsInSave(save) {
  let count = 0;
  for (const key of Object.keys(save.levels)) {
    for (const m of save.levels[key].medals || []) if (m) count++;
  }
  return count;
}
