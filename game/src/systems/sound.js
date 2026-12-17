// Tiny WebAudio cue synth. No audio files; every cue is a short oscillator blip.
const TONES = {
  bell: [660, 0.16, 'triangle'],
  dash: [240, 0.07, 'sawtooth'],
  wait: [180, 0.05, 'sine'],
  lure: [520, 0.1, 'triangle'],
  cart: [130, 0.18, 'square'],
  curtain: [390, 0.14, 'triangle'],
  nearMiss: [820, 0.12, 'sawtooth'],
  steal: [880, 0.2, 'triangle'],
  exit: [990, 0.28, 'triangle'],
  caught: [110, 0.35, 'sawtooth'],
  click: [440, 0.04, 'sine'],
};

export class Sound {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.enabled || this.ctx) return;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    } catch (err) {
      this.enabled = false;
    }
  }

  play(kind) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    const spec = TONES[kind] || TONES.click;
    const [freq, dur, type] = spec;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (err) {
      // Audio is optional; ignore synthesis failures.
    }
  }
}
