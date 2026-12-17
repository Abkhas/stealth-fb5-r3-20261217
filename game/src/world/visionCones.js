// Vision cone geometry and visibility tests. Cones are clipped by cover so the red wedge never paints through props.
import { nearestObstacleDistance, lineOfSight, coverRects } from './grid.js';

export function normalizeAngle(a) {
  let x = a;
  while (x > Math.PI) x -= Math.PI * 2;
  while (x < -Math.PI) x += Math.PI * 2;
  return x;
}

export function angleDiff(a, b) {
  return normalizeAngle(a - b);
}

export function pointInCone(px, py, gx, gy, facing, halfAngle, range) {
  if (range <= 0) return false;
  const dx = px - gx;
  const dy = py - gy;
  const dist = Math.hypot(dx, dy);
  if (dist > range) return false;
  if (dist < 1e-6) return true;
  const ang = Math.atan2(dy, dx);
  return Math.abs(angleDiff(ang, facing)) <= halfAngle + 1e-9;
}

export function conePolygon(state, rects, rayCount = 24) {
  const { x, y, facing, range } = state;
  if (range <= 0) return [{ x, y }];
  const half = state.halfAngle ?? 0.4;
  const pts = [{ x, y }];
  for (let i = 0; i <= rayCount; i++) {
    const ang = facing - half + (2 * half * i) / rayCount;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const dist = nearestObstacleDistance(x, y, dx, dy, rects, range);
    pts.push({ x: x + dx * dist, y: y + dy * dist });
  }
  return pts;
}

export function guardSeesPoint(state, px, py, rects, halfAngle, level = null) {
  if (!pointInCone(px, py, state.x, state.y, state.facing, halfAngle, state.range)) return false;
  if (level) return lineOfSight(level, state.x, state.y, px, py, rects);
  for (const rect of rects) {
    if (segmentHits(state.x, state.y, px, py, rect)) return false;
  }
  return true;
}

function segmentHits(x1, y1, x2, y2, rect) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tMin = 0;
  let tMax = 1;
  if (Math.abs(dx) < 1e-9) {
    if (x1 < rect.x || x1 > rect.x + rect.w) return false;
  } else {
    let t1 = (rect.x - x1) / dx;
    let t2 = (rect.x + rect.w - x1) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }
  if (Math.abs(dy) < 1e-9) {
    if (y1 < rect.y || y1 > rect.y + rect.h) return false;
  } else {
    let t1 = (rect.y - y1) / dy;
    let t2 = (rect.y + rect.h - y1) / dy;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }
  return tMax >= 0 && tMin <= 1;
}

export function buildConePolys(guards, states, level) {
  const rects = coverRects(level);
  return guards.map((guard, i) => {
    const st = states[i];
    const full = { ...st, halfAngle: guard.halfAngle };
    return {
      points: conePolygon(full, rects, 22),
      state: st,
      halfAngle: guard.halfAngle,
    };
  });
}
