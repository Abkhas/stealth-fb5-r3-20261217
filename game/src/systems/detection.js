// Detection, near-miss and wary-meter rules. Hidden inside the curtain band means unseen by every guard.
import { DETECTION } from '../config.js';
import { coverRects, lineOfSight } from '../world/grid.js';
import { bandStateAt, pointInBand } from '../world/curtainClock.js';
import { pointInCone } from '../world/visionCones.js';

export function createDetectionState() {
  return {
    awareness: [0, 0, 0, 0],
    nearMissed: [false, false, false, false],
    wary: 0,
    nearMisses: 0,
    peakSeen: 0,
    everSeen: false,
    caught: false,
    caughtBy: null,
    seenNow: [false, false, false, false],
    hidden: false,
  };
}

export function guardSeesPlayer(player, guard, state, rects, level) {
  if (state.range <= 0) return false;
  if (!pointInCone(player.x, player.y, state.x, state.y, state.facing, guard.halfAngle, state.range)) return false;
  return lineOfSight(level, state.x, state.y, player.x, player.y, rects);
}

export function visibilityAt(player, guards, guardStates, level, time, rects = null) {
  const list = rects ?? coverRects(level);
  const band = bandStateAt(time);
  const hidden = pointInBand(player.x, player.y, band);
  const seen = guards.map((guard, i) => {
    if (hidden) return false;
    return guardSeesPlayer(player, guard, guardStates[i], list, level);
  });
  return { hidden, seen, band };
}

// Advance awareness and wary by dt. Returns event flags for sound and HUD feedback.
export function stepDetection(det, player, guards, guardStates, level, dt, time, rects = null) {
  const vis = visibilityAt(player, guards, guardStates, level, time, rects);
  const events = { seenAny: false, nearMiss: false, caught: false, hidden: vis.hidden };
  det.hidden = vis.hidden;
  det.seenNow = vis.seen;
  let anySees = false;
  let anyOver25 = false;
  for (let i = 0; i < guards.length; i++) {
    const sees = vis.seen[i];
    const st = guardStates[i];
    if (sees) {
      anySees = true;
      const dist = Math.hypot(player.x - st.x, player.y - st.y);
      const rate = dist <= st.range * 0.55 ? DETECTION.awareRateNear : DETECTION.awareRateFar;
      det.awareness[i] = Math.min(100, det.awareness[i] + rate * dt);
      player.everSeen = true;
    } else {
      det.awareness[i] = Math.max(0, det.awareness[i] - DETECTION.coolRate * dt);
    }
    if (det.awareness[i] > 25) anyOver25 = true;
    if (det.awareness[i] >= DETECTION.nearMissAt && !det.nearMissed[i]) {
      det.nearMissed[i] = true;
      det.wary = Math.min(100, det.wary + DETECTION.waryGain);
      det.nearMisses += 1;
      events.nearMiss = true;
    }
    if (det.awareness[i] < 25) det.nearMissed[i] = false;
    if (det.awareness[i] >= DETECTION.alarmAt) {
      det.caught = true;
      det.caughtBy = i;
    }
  }
  if (anySees) events.seenAny = true;
  if (!anySees && !anyOver25) {
    det.wary = Math.max(0, det.wary - DETECTION.waryDecay * dt);
  }
  if (det.wary >= DETECTION.waryAlarm) {
    det.caught = true;
    if (det.caughtBy == null) det.caughtBy = -1;
  }
  const peak = Math.max(...det.awareness);
  if (peak > det.peakSeen) det.peakSeen = peak;
  if (peak > player.peakSeen) player.peakSeen = peak;
  if (det.caught) {
    player.caught = true;
    events.caught = true;
  }
  return events;
}

export function waryRecovering(det, guardStates) {
  for (let i = 0; i < det.awareness.length; i++) {
    if (det.awareness[i] > 25) return false;
  }
  return det.wary > 0;
}

export function awarenessLabel(value) {
  if (value >= 100) return 'CAUGHT';
  if (value >= 55) return 'SUSPICIOUS';
  if (value > 0) return 'UNEASY';
  return 'CALM';
}
