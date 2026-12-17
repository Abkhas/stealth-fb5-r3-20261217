// Deterministic ping-pong patrols. A guard's position and facing depend only on time and its lane data.
import { GRID } from '../config.js';
import { cellCenter } from './grid.js';

export function guardPath(guard) {
  return guard.lane.map(([col, row]) => cellCenter(col, row));
}

export function guardCycle(guard) {
  const [a, b] = guardPath(guard);
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const travel = length / guard.speed;
  return { a, b, length, travel, cycle: 2 * (guard.pause + travel) };
}

export function guardStateAt(guard, t, opts = {}) {
  const { a, b, length, travel, cycle } = guardCycle(guard);
  const lureUntil = opts.lureUntil ?? -1;
  const cartUntil = opts.cartUntil ?? -1;
  const range = t < cartUntil ? guard.range * 0.65 : guard.range;
  if (t < lureUntil && opts.lurePos) {
    return {
      x: opts.lurePos.x,
      y: opts.lurePos.y,
      facing: opts.lureFacing ?? guard.idleFacing ?? 0,
      range: 0,
      baseRange: range,
      distracted: true,
    };
  }
  let u = ((t + guard.phase) % cycle + cycle) % cycle;
  const dx = (b.x - a.x) / (length || 1);
  const dy = (b.y - a.y) / (length || 1);
  const forward = Math.atan2(dy, dx);
  const backward = Math.atan2(-dy, -dx);
  if (u < guard.pause) {
    return { x: a.x, y: a.y, facing: guard.idleFacing ?? forward, range, baseRange: range, distracted: false };
  }
  u -= guard.pause;
  if (u < travel) {
    const k = u / travel;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, facing: forward, range, baseRange: range, distracted: false };
  }
  u -= travel;
  if (u < guard.pause) {
    return { x: b.x, y: b.y, facing: backward, range, baseRange: range, distracted: false };
  }
  u -= guard.pause;
  const k = Math.min(1, u / travel);
  return { x: b.x + (a.x - b.x) * k, y: b.y + (a.y - b.y) * k, facing: backward, range, baseRange: range, distracted: false };
}

export function guardPhaseInfo(guard, t) {
  const { a, b, travel, cycle } = guardCycle(guard);
  let u = ((t + guard.phase) % cycle + cycle) % cycle;
  if (u < guard.pause) return { mode: 'pauseA', timeLeft: guard.pause - u, at: 'a' };
  u -= guard.pause;
  if (u < travel) return { mode: 'moveAB', timeLeft: travel - u, at: 'ab' };
  u -= travel;
  if (u < guard.pause) return { mode: 'pauseB', timeLeft: guard.pause - u, at: 'b' };
  u -= guard.pause;
  return { mode: 'moveBA', timeLeft: Math.max(0, travel - u), at: 'ba' };
}

export function guardCell(guard) {
  return { col: guard.lane[0][0], row: guard.lane[0][1] };
}

export function lanePoints(lane) {
  return lane.map(([col, row]) => ({ col, row, x: cellCenter(col, row).x, y: cellCenter(col, row).y }));
}

export function guardLaneLength(lane) {
  const [a, b] = lanePoints(lane);
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function snapToLane(guard, x, y) {
  const { a, b, length } = guardCycle(guard);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (length * length || 1)));
  return { x: a.x + dx * t, y: a.y + dy * t, cell: { col: GRID.cols, row: GRID.rows } };
}
