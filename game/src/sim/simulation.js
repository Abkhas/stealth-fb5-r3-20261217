// Deterministic run simulation used by both the live game and the bot proof.
import { PLAYER, PRICES, DETECTION } from '../config.js';
import { cellCenter, coverRects } from '../world/grid.js';
import { bandStateAt, pointInBand } from '../world/curtainClock.js';
import { createPlayer, startDash, startWait, stepPlayer, isWaiting } from '../actors/player.js';
import { createGuardRuntime, guardState } from '../actors/guard.js';
import { createDetectionState, stepDetection } from '../systems/detection.js';
import { createCueState, pushCue, CUE_COPY } from '../systems/noise.js';
import { createTrickState, triggerLure, triggerCart, triggerCurtain, effectiveBandTime } from '../systems/tricks.js';
import { evaluateRun } from '../systems/scoring.js';

export const MAX_RUN_SECONDS = 240;

export function createRun(level, opts = {}) {
  const player = createPlayer(level);
  const guardRuntimes = level.guards.map(createGuardRuntime);
  const trickState = createTrickState();
  const det = createDetectionState();
  const cueState = createCueState();
  const rects = coverRects(level);
  const state = {
    level,
    player,
    guards: level.guards,
    guardRuntimes,
    trickState,
    det,
    cueState,
    rects,
    time: 0,
    elapsed: 0,
    status: 'playing',
    result: null,
    events: [],
    lastCue: null,
    snapshot: opts.snapshot || null,
    guardStates: [],
    crownPos: cellCenter(level.crown.col, level.crown.row),
    exitPos: cellCenter(level.exit.col, level.exit.row),
    startPos: cellCenter(level.start.col, level.start.row),
    lastBandIndex: 0,
    nearMissFlash: 0,
    hint: '',
  };
  refreshGuards(state);
  state.lastBandIndex = bandNow(state).index;
  if (opts.startTime) {
    state.time = opts.startTime;
    state.lastBandIndex = bandNow(state).index;
    refreshGuards(state);
  }
  return state;
}

export function refreshGuards(state) {
  if (state.snapshot && state.snapshot.guardStates) {
    state.guardStates = state.snapshot.guardStates;
    return;
  }
  state.guardStates = state.guards.map((guard, i) => guardState(state.guardRuntimes[i], guard, state.time));
}

export function bandNow(state) {
  return bandStateAt(effectiveBandTime(state.time, state.trickState));
}

export function playerHiddenNow(state) {
  return pointInBand(state.player.x, state.player.y, bandNow(state));
}

export function runAction(state, action, moveVec = { x: 0, y: 0 }) {
  if (state.status !== 'playing') return { ok: false, reason: 'run ended' };
  const { player, time } = state;
  let receipt = { ok: false, reason: 'unknown action' };
  if (action === 'dash') {
    if (startDash(player, state.time, moveVec)) {
      player.spent += PRICES.dash;
      player.tricks.dash += 1;
      receipt = { ok: true, paid: PRICES.dash, cue: CUE_COPY.dash, label: 'dash burst' };
    } else receipt = { ok: false, reason: 'dash cooling or waiting' };
  } else if (action === 'wait') {
    if (startWait(player, state.time)) {
      player.spent += PRICES.wait;
      player.tricks.wait += 1;
      receipt = { ok: true, paid: PRICES.wait, cue: CUE_COPY.wait, label: 'wait 1.2 s' };
    } else receipt = { ok: false, reason: 'already waiting' };
  } else if (action === 'lure') {
    receipt = triggerLure(state, state.time);
  } else if (action === 'cart') {
    receipt = triggerCart(state, state.time);
  } else if (action === 'curtain') {
    receipt = triggerCurtain(state, state.time);
  }
  if (receipt.ok) {
    const cue = pushCue(state.cueState, state.time, receipt.cue.kind, receipt.cue.label, receipt.cue.detail);
    state.lastCue = cue;
    state.events.push({ type: 'cue', cue, paid: receipt.paid });
  }
  return receipt;
}

function finishRun(state, status) {
  state.status = status;
  state.player.escaped = status === 'won';
  state.player.caught = status === 'caught';
  state.result = evaluateRun(state.level, {
    peakSeen: state.det.peakSeen,
    time: state.elapsed,
    spent: state.player.spent,
    escaped: status === 'won',
  });
  state.result.status = status;
  state.result.nearMisses = state.det.nearMisses;
  state.result.wary = state.det.wary;
}

export function updateRun(state, dtReal, moveVec = { x: 0, y: 0 }) {
  if (state.status !== 'playing') return state;
  const dt = Math.min(0.05, Math.max(0, dtReal));
  if (dt <= 0) return state;
  const { player } = state;
  const waiting = isWaiting(player, state.time);
  const scale = waiting ? PLAYER.waitScale : 1;
  const dtSim = dt * scale;

  stepPlayer(player, state.level, dtSim, moveVec, state.time);
  state.time += dtSim;
  state.elapsed += dt;
  refreshGuards(state);

  const band = bandNow(state);
  if (band.index !== state.lastBandIndex) {
    state.lastBandIndex = band.index;
    const cue = pushCue(state.cueState, state.time, 'bell', CUE_COPY.bell.label, CUE_COPY.bell.detail);
    state.lastCue = cue;
    state.events.push({ type: 'cue', cue, paid: 0 });
  }

  if (!player.hasCrown) {
    const d = Math.hypot(player.x - state.crownPos.x, player.y - state.crownPos.y);
    if (d <= PLAYER.pickupRadius) {
      player.hasCrown = true;
      const cue = pushCue(state.cueState, state.time, 'steal', CUE_COPY.steal.label, CUE_COPY.steal.detail);
      state.lastCue = cue;
      state.events.push({ type: 'steal', cue });
    }
  }

  const events = stepDetection(state.det, player, state.guards, state.guardStates, state.level, dtSim, state.time, state.rects);
  if (events.nearMiss) {
    state.nearMissFlash = 1.6;
    const cue = pushCue(state.cueState, state.time, 'nearMiss', CUE_COPY.nearMiss.label, CUE_COPY.nearMiss.detail);
    state.lastCue = cue;
    state.events.push({ type: 'nearMiss', cue });
  }
  if (state.nearMissFlash > 0) state.nearMissFlash = Math.max(0, state.nearMissFlash - dt);

  if (events.caught) {
    finishRun(state, 'caught');
    state.events.push({ type: 'caught' });
    return state;
  }

  if (player.hasCrown) {
    const d = Math.hypot(player.x - state.exitPos.x, player.y - state.exitPos.y);
    if (d <= PLAYER.exitRadius) {
      const cue = pushCue(state.cueState, state.time, 'exit', CUE_COPY.exit.label, CUE_COPY.exit.detail);
      state.lastCue = cue;
      state.events.push({ type: 'exit', cue });
      finishRun(state, 'won');
      return state;
    }
  }

  if (state.elapsed >= MAX_RUN_SECONDS) {
    finishRun(state, 'caught');
    state.events.push({ type: 'timeout' });
  }
  return state;
}

export function drainEvents(state) {
  const out = state.events.slice();
  state.events.length = 0;
  return out;
}

export function runSummary(state) {
  return {
    status: state.status,
    time: state.elapsed,
    spent: state.player.spent,
    peakSeen: state.det.peakSeen,
    nearMisses: state.det.nearMisses,
    wary: state.det.wary,
    hasCrown: state.player.hasCrown,
    result: state.result,
  };
}
