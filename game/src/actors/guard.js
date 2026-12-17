// Guard runtime wrappers: patrol state, distraction and prop-cart range suppression.
import { guardStateAt } from '../world/patrols.js';

export function createGuardRuntime(guard) {
  return {
    id: guard.id,
    lureUntil: -1,
    lurePos: null,
    lureFacing: 0,
    cartUntil: -1,
    lastState: null,
  };
}

export function guardState(runtime, guard, time) {
  const state = guardStateAt(guard, time, {
    lureUntil: runtime.lureUntil,
    lurePos: runtime.lurePos,
    lureFacing: runtime.lureFacing,
    cartUntil: runtime.cartUntil,
  });
  runtime.lastState = state;
  return state;
}

export function distractGuard(runtime, guard, time, duration) {
  const current = runtime.lastState ?? guardStateAt(guard, time, {});
  runtime.lureUntil = time + duration;
  runtime.lurePos = { x: current.x, y: current.y };
  runtime.lureFacing = current.facing + Math.PI;
  return current;
}

export function guardStatusLabel(guard, state, awareness = 0) {
  if (state.distracted) return 'chasing the penny lure';
  if (awareness >= 55) return 'suspicious — backing off';
  return `${guard.role} on patrol`;
}
