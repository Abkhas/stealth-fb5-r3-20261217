// The moving curtain-shadow clock. Three band positions cycle every 18 seconds.
import { BAND, LAYOUT } from '../config.js';

export const BAND_CYCLE = BAND.positions.length * BAND.duration;
export const PLAYFIELD_H = LAYOUT.playfield.h;

export function bandXAt(y, xBottom, slant = BAND.slant) {
  return xBottom + slant * (1 - y / PLAYFIELD_H);
}

export function bandStateAt(t) {
  const cycle = ((t % BAND_CYCLE) + BAND_CYCLE) % BAND_CYCLE;
  const index = Math.floor(cycle / BAND.duration);
  const elapsed = cycle - index * BAND.duration;
  const nextIndex = (index + 1) % BAND.positions.length;
  const xBottom = BAND.positions[index];
  const nextXBottom = BAND.positions[nextIndex];
  return {
    index,
    xBottom,
    xTop: xBottom + BAND.slant,
    nextIndex,
    nextXBottom,
    nextXTop: nextXBottom + BAND.slant,
    elapsed,
    timeLeft: BAND.duration - elapsed,
    cycle,
  };
}

export function bandLeftAt(y, xBottom) {
  return bandXAt(y, xBottom);
}

export function bandRightAt(y, xBottom) {
  return bandXAt(y, xBottom) + BAND.width;
}

export function pointInBand(px, py, state, pad = 0) {
  if (py < BAND.yMin - pad || py > BAND.yMax + pad) return false;
  const left = bandXAt(py, state.xBottom) - pad;
  const right = bandXAt(py, state.xBottom) + BAND.width + pad;
  return px >= left && px <= right;
}

export function bandCenterAt(y, xBottom) {
  return bandXAt(y, xBottom) + BAND.width / 2;
}

export function bandPolygon(xBottom, yMin = BAND.yMin, yMax = BAND.yMax) {
  const l = bandXAt(yMin, xBottom);
  const r = l + BAND.width;
  const bl = bandXAt(yMax, xBottom);
  const br = bl + BAND.width;
  return [
    { x: l, y: yMin },
    { x: r, y: yMin },
    { x: br, y: yMax },
    { x: bl, y: yMax },
  ];
}

export function ghostStateAt(t) {
  const state = bandStateAt(t);
  return {
    ...state,
    ghostXBottom: state.nextXBottom,
    ghostXTop: state.nextXTop,
    ghostYMin: BAND.ghostYMin,
    ghostYMax: BAND.ghostYMax,
  };
}

// The band the player must reach after the current one expires.
export function nextBandXBottom(t) {
  return bandStateAt(t).nextXBottom;
}
