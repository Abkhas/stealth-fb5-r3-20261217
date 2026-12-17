// Player movement primitives: walking, dash bursts and paid fast-forward waits.
import { PLAYER } from '../config.js';
import { cellCenter, moveCircle } from '../world/grid.js';

export function createPlayer(level) {
  const c = cellCenter(level.start.col, level.start.row);
  return {
    x: c.x,
    y: c.y,
    radius: PLAYER.radius,
    facing: 0,
    lastDir: { x: 1, y: 0 },
    dashUntil: -1,
    dashDir: { x: 1, y: 0 },
    dashCooldownUntil: -1,
    waitUntil: -1,
    waitStart: -1,
    moveTarget: null,
    hidden: false,
    seen: false,
    peakSeen: 0,
    everSeen: false,
    spent: 0,
    hasCrown: false,
    escaped: false,
    caught: false,
    tricks: { lure: 0, cart: 0, curtain: 0, wait: 0, dash: 0 },
  };
}

export function isWaiting(player, time) {
  return time < player.waitUntil;
}

export function isDashing(player, time) {
  return time < player.dashUntil;
}

export function startDash(player, time, dir) {
  if (time < player.dashCooldownUntil || isWaiting(player, time)) return false;
  let dx = dir.x;
  let dy = dir.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) {
    dx = player.lastDir.x;
    dy = player.lastDir.y;
  } else {
    dx /= len;
    dy /= len;
  }
  player.dashDir = { x: dx, y: dy };
  player.lastDir = { x: dx, y: dy };
  player.dashUntil = time + PLAYER.dashTime;
  player.dashCooldownUntil = time + PLAYER.dashCooldown;
  player.facing = Math.atan2(dy, dx);
  return true;
}

export function startWait(player, time) {
  if (isWaiting(player, time)) return false;
  player.waitStart = time;
  player.waitUntil = time + PLAYER.waitTime;
  player.moveTarget = null;
  return true;
}

export function stepPlayer(player, level, dt, input, time) {
  if (isWaiting(player, time)) {
    return { moved: 0, waiting: true };
  }
  let dx = input.x || 0;
  let dy = input.y || 0;
  const len = Math.hypot(dx, dy);
  const dashing = isDashing(player, time);
  let speed = PLAYER.speed * (input.speedScale ?? 1);
  if (dashing) {
    dx = player.dashDir.x;
    dy = player.dashDir.y;
    speed = PLAYER.dashSpeed;
  } else if (len > 1e-6) {
    dx /= len;
    dy /= len;
    player.lastDir = { x: dx, y: dy };
  }
  if (len < 1e-6 && !dashing) {
    return { moved: 0, waiting: false };
  }
  const beforeX = player.x;
  const beforeY = player.y;
  const next = moveCircle(level, player.x, player.y, dx * speed * dt, dy * speed * dt, player.radius);
  player.x = next.x;
  player.y = next.y;
  player.facing = Math.atan2(dy, dx);
  const moved = Math.hypot(player.x - beforeX, player.y - beforeY);
  return { moved, waiting: false };
}
