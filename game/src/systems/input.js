// Keyboard and pointer input mapped into the fixed 1024x640 design space.
import { VIEW } from '../config.js';

const MOVE_KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.click = null;
    this.pointer = { x: 0, y: 0 };
    this.canvas = null;
    this.bound = {};
  }

  attach(canvas) {
    this.canvas = canvas;
    const keydown = (e) => {
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    };
    const keyup = (e) => {
      this.down.delete(e.code);
    };
    const blur = () => {
      this.down.clear();
    };
    const pointerdown = (e) => {
      this.updatePointer(e);
      this.click = { x: this.pointer.x, y: this.pointer.y, button: e.button };
    };
    const pointermove = (e) => this.updatePointer(e);
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('blur', blur);
    canvas.addEventListener('pointerdown', pointerdown);
    canvas.addEventListener('pointermove', pointermove);
    this.bound = { keydown, keyup, blur, pointerdown, pointermove };
  }

  updatePointer(e) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * VIEW.width;
    this.pointer.y = ((e.clientY - rect.top) / rect.height) * VIEW.height;
  }

  isDown(code) {
    return this.down.has(code);
  }

  wasPressed(code) {
    if (this.pressed.has(code)) {
      this.pressed.delete(code);
      return true;
    }
    return false;
  }

  consumePress(...codes) {
    for (const code of codes) {
      if (this.pressed.has(code)) {
        this.pressed.delete(code);
        return true;
      }
    }
    return false;
  }

  consumeClick() {
    const c = this.click;
    this.click = null;
    return c;
  }

  clearFrame() {
    this.pressed.clear();
  }

  moveVector() {
    let x = 0;
    let y = 0;
    for (const [code, [dx, dy]] of Object.entries(MOVE_KEYS)) {
      if (this.down.has(code)) {
        x += dx;
        y += dy;
      }
    }
    return { x, y };
  }
}
