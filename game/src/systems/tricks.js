// Paid tricks: wait, dash, penny lure, prop cart and curtain line. Each returns a receipt for HUD and audio.
import { PLAYER, PRICES } from '../config.js';
import { BAND_CYCLE, bandStateAt } from '../world/curtainClock.js';
import { distractGuard } from '../actors/guard.js';
import { CUE_COPY } from './noise.js';

export function createTrickState() {
  return {
    lureCooldownUntil: -1,
    cartCooldownUntil: -1,
    cartUntil: -1,
    curtainCooldownUntil: -1,
    bandShift: 0,
    curtainJumps: 0,
  };
}

export function effectiveBandTime(time, trickState) {
  return time + trickState.bandShift;
}

export function trickCooldown(trickState, name, time) {
  if (name === 'lure') return Math.max(0, trickState.lureCooldownUntil - time);
  if (name === 'cart') return Math.max(0, trickState.cartCooldownUntil - time);
  if (name === 'curtain') return Math.max(0, trickState.curtainCooldownUntil - time);
  return 0;
}

export function charge(player, name) {
  const price = PRICES[name];
  player.spent += price;
  player.tricks[name] = (player.tricks[name] || 0) + 1;
  return price;
}

export function triggerLure(state, time) {
  const { player, guards, guardRuntimes, trickState } = state;
  if (time < trickState.lureCooldownUntil) return { ok: false, reason: 'lure cooling' };
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < guards.length; i++) {
    const st = guardRuntimes[i].lastState;
    if (!st) continue;
    const d = Math.hypot(st.x - player.x, st.y - player.y);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  distractGuard(guardRuntimes[best], guards[best], time, PLAYER.lureTime);
  trickState.lureCooldownUntil = time + PLAYER.lureCooldown;
  const paid = charge(player, 'lure');
  return { ok: true, guard: best, paid, cue: CUE_COPY.lure, label: `${guards[best].name} lured` };
}

export function triggerCart(state, time) {
  const { player, guardRuntimes, trickState } = state;
  if (time < trickState.cartCooldownUntil) return { ok: false, reason: 'cart cooling' };
  trickState.cartUntil = time + PLAYER.cartTime;
  trickState.cartCooldownUntil = time + PLAYER.cartCooldown;
  for (const rt of guardRuntimes) rt.cartUntil = trickState.cartUntil;
  const paid = charge(player, 'cart');
  return { ok: true, paid, cue: CUE_COPY.cart, label: 'prop cart rolled out' };
}

export function triggerCurtain(state, time) {
  const { player, trickState } = state;
  if (time < trickState.curtainCooldownUntil) return { ok: false, reason: 'curtain line cooling' };
  const current = bandStateAt(time + trickState.bandShift);
  const targetCycle = (current.index + 1) * 6.0;
  let delta = targetCycle - current.cycle;
  if (delta <= 0.001) delta += BAND_CYCLE;
  trickState.bandShift += delta;
  trickState.curtainCooldownUntil = time + PLAYER.curtainCooldown;
  trickState.curtainJumps += 1;
  const paid = charge(player, 'curtain');
  return { ok: true, paid, cue: CUE_COPY.curtain, label: 'curtain line yanked' };
}
