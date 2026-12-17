// Grid math, cover collision and line-of-sight ray tests shared by the game, renderer and bot.
import { GRID, LAYOUT } from '../config.js';

export const PLAYFIELD = LAYOUT.playfield;

export function cellX(col) {
  return GRID.originX + col * GRID.cell + GRID.cell / 2;
}

export function cellY(row) {
  return GRID.originY + row * GRID.cell + GRID.cell / 2;
}

export function cellCenter(col, row) {
  return { x: cellX(col), y: cellY(row) };
}

export function cellOf(x, y) {
  return {
    col: Math.floor((x - GRID.originX) / GRID.cell),
    row: Math.floor((y - GRID.originY) / GRID.cell),
  };
}

export function cellKey(col, row) {
  return row * GRID.cols + col;
}

export function inBounds(col, row) {
  return col >= 0 && col < GRID.cols && row >= 0 && row < GRID.rows;
}

export function blockRect(block) {
  return {
    x: GRID.originX + block.col * GRID.cell,
    y: GRID.originY + block.row * GRID.cell,
    w: block.w * GRID.cell,
    h: block.h * GRID.cell,
  };
}

export function coverRects(level) {
  return level.cover.map(blockRect);
}

export function cellHasCover(level, col, row) {
  for (const b of level.cover) {
    if (col >= b.col && col < b.col + b.w && row >= b.row && row < b.row + b.h) return true;
  }
  return false;
}

export function cellWalkable(level, col, row) {
  return inBounds(col, row) && !cellHasCover(level, col, row);
}

export function clampToPlayfield(x, y, margin = 0) {
  return {
    x: Math.max(margin, Math.min(PLAYFIELD.w - margin, x)),
    y: Math.max(margin, Math.min(PLAYFIELD.h - margin, y)),
  };
}

export function circleHitsRect(cx, cy, radius, rect) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < radius * radius;
}

export function circleBlocked(level, x, y, radius) {
  for (const rect of coverRects(level)) {
    if (circleHitsRect(x, y, radius, rect)) return true;
  }
  return false;
}

// Slide a circular actor along cover by resolving each axis separately.
export function moveCircle(level, x, y, dx, dy, radius) {
  let nx = x + dx;
  let ny = y;
  if (circleBlocked(level, nx, ny, radius)) nx = x;
  ny = y + dy;
  if (circleBlocked(level, nx, ny, radius)) ny = y;
  const clamped = clampToPlayfield(nx, ny, radius + 1);
  return { x: clamped.x, y: clamped.y };
}

// Segment versus axis-aligned rectangle using the slab method. Returns true when they overlap.
export function segmentIntersectsRect(x1, y1, x2, y2, rect, pad = 0) {
  const minX = rect.x - pad;
  const maxX = rect.x + rect.w + pad;
  const minY = rect.y - pad;
  const maxY = rect.y + rect.h + pad;
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tMin = 0;
  let tMax = 1;
  if (Math.abs(dx) < 1e-9) {
    if (x1 < minX || x1 > maxX) return false;
  } else {
    let t1 = (minX - x1) / dx;
    let t2 = (maxX - x1) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }
  if (Math.abs(dy) < 1e-9) {
    if (y1 < minY || y1 > maxY) return false;
  } else {
    let t1 = (minY - y1) / dy;
    let t2 = (maxY - y1) / dy;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }
  return tMax >= 0 && tMin <= 1;
}

export function lineOfSight(level, x1, y1, x2, y2, rects = null) {
  const list = rects ?? coverRects(level);
  for (const rect of list) {
    if (segmentIntersectsRect(x1, y1, x2, y2, rect, 0)) return false;
  }
  return true;
}

// Nearest positive hit distance for a ray against one rectangle.
export function rayRectDistance(ox, oy, dx, dy, rect) {
  let tMin = 0;
  let tMax = Infinity;
  if (Math.abs(dx) < 1e-9) {
    if (ox < rect.x || ox > rect.x + rect.w) return Infinity;
  } else {
    let t1 = (rect.x - ox) / dx;
    let t2 = (rect.x + rect.w - ox) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return Infinity;
  }
  if (Math.abs(dy) < 1e-9) {
    if (oy < rect.y || oy > rect.y + rect.h) return Infinity;
  } else {
    let t1 = (rect.y - oy) / dy;
    let t2 = (rect.y + rect.h - oy) / dy;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return Infinity;
  }
  if (tMax < 0) return Infinity;
  return tMin >= 0 ? tMin : tMax;
}

// Clip a ray to the playfield rectangle and return its travel distance.
export function rayPlayfieldDistance(ox, oy, dx, dy) {
  let best = Infinity;
  if (dx > 1e-9) best = Math.min(best, (PLAYFIELD.w - ox) / dx);
  if (dx < -1e-9) best = Math.min(best, (0 - ox) / dx);
  if (dy > 1e-9) best = Math.min(best, (PLAYFIELD.h - oy) / dy);
  if (dy < -1e-9) best = Math.min(best, (0 - oy) / dy);
  return Math.max(0, best);
}

export function nearestObstacleDistance(ox, oy, dx, dy, rects, maxDist) {
  let best = Math.min(maxDist, rayPlayfieldDistance(ox, oy, dx, dy));
  for (const rect of rects) {
    const hit = rayRectDistance(ox, oy, dx, dy, rect);
    if (hit < best) best = hit;
  }
  return best;
}
