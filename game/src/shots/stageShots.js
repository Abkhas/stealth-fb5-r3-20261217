// Deterministic staged views used by ?shot=cover|recovery|almanac|grade for the four 1024x640 screenshots.
import { cellCenter, coverRects } from '../world/grid.js';
import { getLevel } from '../levels/levelGenerator.js';
import { createRun, refreshGuards } from '../sim/simulation.js';
import { evaluateRun } from '../systems/scoring.js';
import { defaultSave, totalMedalsInSave } from '../systems/save.js';

const DEG = Math.PI / 180;

function makeShotSave() {
  const save = defaultSave();
  save.unlocked = 18;
  for (let id = 1; id <= 17; id++) {
    const lvl = getLevel(id);
    const medals = [id % 2 === 0, id % 3 !== 0, id % 4 !== 0];
    if (id === 12) medals.splice(0, 3, true, true, true);
    const count = medals.filter(Boolean).length;
    const grade = count >= 3 ? 'S' : count === 2 ? 'A' : count === 1 ? 'B' : 'C';
    save.levels[String(id)] = {
      medals,
      bestTime: id === 12 ? 9.8 : Math.max(lvl.par - 1, 6) + (id % 5) * 0.4,
      bestPayout: lvl.crownValue - (id % 4) * 5,
      grade,
      peakSeen: id === 12 ? 0 : id % 2 === 0 ? 0 : 12.5,
      plays: 1 + (id % 3),
    };
  }
  save.totalRuns = 23;
  return save;
}

function makeCoverView() {
  const level = getLevel(12);
  const guardStates = [
    { x: 650, y: 100, facing: 190 * DEG, range: 140, baseRange: 140, distracted: false },
    { x: 520, y: 180, facing: -25 * DEG, range: 125, baseRange: 125, distracted: false },
    { x: 180, y: 250, facing: 180 * DEG, range: 140, baseRange: 140, distracted: false },
    { x: 560, y: 430, facing: 180 * DEG, range: 130, baseRange: 130, distracted: false },
  ];
  const state = createRun(level, { snapshot: { guardStates } });
  state.time = 2.8;
  state.elapsed = 2.8;
  state.rects = coverRects(level);
  state.player.x = 255.5;
  state.player.y = 247.5;
  state.player.facing = 0;
  state.player.hasCrown = false;
  state.player.spent = 0;
  state.player.tricks = { lure: 0, cart: 0, curtain: 0, wait: 0, dash: 0 };
  state.det.wary = 76;
  state.det.nearMisses = 1;
  state.det.awareness = [0, 0, 0, 0];
  state.det.peakSeen = 0;
  state.status = 'playing';
  state.lastBandIndex = 0;
  state.shotMeta = {
    headline: 'DART IN 2.6 s — or the spotlight takes the $1,140 Crown',
    spotlight: 'SPOTLIGHT IN 3.2 s',
    audio: 'AUDIO · call-bell · heard, not seen · 2W',
    ghostLabel: 'NEXT SHADOW BAND → in 3.2 s',
    playerLabel: 'YOU · in curtain shadow = hidden',
    guardPills: [
      { line1: 'IVO · 0%', line2: 'looks away 1.4 s', pct: 0, color: '#ffc83d' },
      { line1: 'MARA · 0%', line2: 'dozes · wakes 0.8 s', pct: 0, color: '#a47bff' },
      { line1: 'PETR · 0%', line2: 'turns 1.4 s', pct: 0, color: '#4fd1c5' },
      { line1: 'SANA · 82%', line2: 'losing interest', pct: 82, question: true, color: '#ff8fa3' },
    ],
    guardPillPos: [
      { x: 560, y: 48 },
      { x: 560, y: 196 },
      { x: 100, y: 190 },
      { x: 390, y: 398 },
    ],
    forecast: [
      { time: 3.2, text: 'band moves to ghost', color: '#63ddff' },
      { time: 3.2, text: 'spotlight sweep', color: '#ff4d5e' },
      { time: 4.6, text: 'Sana cools 0%', color: '#3ce27d' },
      { time: 0.8, text: 'Mara wakes', color: '#a47bff' },
    ],
    watch: [
      { name: 'Ivo', state: 'looks away 1.4 s', pct: 0, color: '#ffc83d' },
      { name: 'Mara', state: 'dozes · wakes 0.8 s', pct: 0, color: '#a47bff' },
      { name: 'Petr', state: 'turns 1.4 s', pct: 0, color: '#4fd1c5' },
      { name: 'Sana', state: 'losing interest', pct: 82, question: true, color: '#ff8fa3' },
    ],
    nearMiss: { count: 1, wary: 76, recovery: 'recovering −4%/s', right: 'spotlight 3.2s' },
    footer: 'CROWN $1,140 − TRICKS $0 − WAITS $0 = PAYOUT $1,140',
  };
  const save = makeShotSave();
  return { screen: 'play', state, save, totalMedals: totalMedalsInSave(save), paused: false, result: null, shot: 'cover' };
}

function makeRecoveryView() {
  const level = getLevel(13);
  const state = createRun(level);
  state.time = 2.2;
  state.elapsed = 6.8;
  refreshGuards(state);
  const p = cellCenter(4, 5);
  state.player.x = p.x;
  state.player.y = p.y;
  state.player.facing = 0;
  state.player.hasCrown = true;
  state.player.spent = 20;
  state.player.tricks = { lure: 1, cart: 0, curtain: 0, wait: 0, dash: 0 };
  state.det.wary = 42;
  state.det.nearMisses = 1;
  state.det.awareness = [18, 0, 0, 8];
  state.det.peakSeen = 18;
  state.status = 'playing';
  state.lastBandIndex = 0;
  state.lastCue = { time: 1.0, kind: 'lure', label: 'penny lure', detail: 'one guard distracted' };
  state.shotMeta = {
    audio: 'AUDIO · penny lure · one guard distracted · 20W',
    guardPillPos: [
      { x: 570, y: 92 },
      { x: 570, y: 330 },
      { x: 360, y: 104 },
      { x: 570, y: 47 },
    ],
  };
  const save = makeShotSave();
  return { screen: 'play', state, save, totalMedals: totalMedalsInSave(save), paused: false, result: null, shot: 'recovery' };
}

function makeAlmanacView() {
  const save = makeShotSave();
  return { screen: 'almanac', state: null, save, totalMedals: totalMedalsInSave(save), almanacPage: 0, selectedLevel: 12, paused: false, result: null, shot: 'almanac' };
}

function makeGradeView() {
  const level = getLevel(12);
  const state = createRun(level);
  state.time = 9.8;
  state.elapsed = 9.8;
  refreshGuards(state);
  state.player.x = state.exitPos.x;
  state.player.y = state.exitPos.y;
  state.player.facing = 0;
  state.player.hasCrown = true;
  state.player.spent = 0;
  state.player.tricks = { lure: 0, cart: 0, curtain: 0, wait: 0, dash: 0 };
  state.det.peakSeen = 0;
  state.det.wary = 18;
  state.det.nearMisses = 0;
  state.det.awareness = [0, 0, 0, 0];
  state.status = 'won';
  state.result = evaluateRun(level, { peakSeen: 0, time: 9.8, spent: 0, escaped: true });
  state.result.status = 'won';
  state.result.nearMisses = 0;
  state.result.wary = 18;
  const save = makeShotSave();
  return { screen: 'play', state, save, totalMedals: totalMedalsInSave(save), paused: false, result: state.result, shot: 'grade' };
}

export function createShotView(name) {
  if (name === 'cover') return makeCoverView();
  if (name === 'recovery') return makeRecoveryView();
  if (name === 'almanac') return makeAlmanacView();
  if (name === 'grade') return makeGradeView();
  return null;
}
