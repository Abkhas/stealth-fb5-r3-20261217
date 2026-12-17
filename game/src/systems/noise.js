// Audio cue log. Every loud action posts a short pill so the player can read what the backstage heard.
export const CUE_DURATION = 2.4;

export function createCueState() {
  return { cues: [], lastBandIndex: 0, nextId: 1 };
}

export function pushCue(cueState, time, kind, label, detail = '') {
  const cue = { id: cueState.nextId++, time, kind, label, detail };
  cueState.cues.push(cue);
  if (cueState.cues.length > 24) cueState.cues.shift();
  return cue;
}

export function activeCue(cueState, time, duration = CUE_DURATION) {
  for (let i = cueState.cues.length - 1; i >= 0; i--) {
    const cue = cueState.cues[i];
    if (time - cue.time <= duration) return cue;
  }
  return null;
}

export function cueOpacity(cue, time, duration = CUE_DURATION) {
  const age = time - cue.time;
  if (age < 0 || age > duration) return 0;
  if (age < 0.15) return age / 0.15;
  if (age > duration - 0.4) return Math.max(0, (duration - age) / 0.4);
  return 1;
}

export const CUE_COPY = {
  bell: { kind: 'bell', label: 'call-bell', detail: 'heard, not seen' },
  dash: { kind: 'dash', label: 'soft shoes', detail: 'heard in 3 cells' },
  wait: { kind: 'wait', label: 'held breath', detail: 'silent' },
  lure: { kind: 'lure', label: 'penny lure', detail: 'one guard distracted' },
  cart: { kind: 'cart', label: 'prop cart', detail: 'cones shrink 35%' },
  curtain: { kind: 'curtain', label: 'curtain line', detail: 'band jumps ahead' },
  nearMiss: { kind: 'nearMiss', label: 'near miss', detail: 'wary +16' },
  steal: { kind: 'steal', label: 'crown lifted', detail: 'exit now' },
  exit: { kind: 'exit', label: 'curtain call', detail: 'clean exit' },
};
