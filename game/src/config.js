// Shared constants for THE THIRD BELL. All layout numbers are in the fixed 1024x640 design space.
export const VIEW = { width: 1024, height: 640 };

export const LAYOUT = {
  header: { x: 0, y: 0, w: 1024, h: 44 },
  playfield: { x: 0, y: 48, w: 736, h: 452 },
  rail: { x: 744, y: 48, w: 280, h: 484 },
  nearMiss: { x: 0, y: 500, w: 736, h: 32 },
  footer: { x: 0, y: 532, w: 736, h: 36 },
  controls: { x: 0, y: 568, w: 1024, h: 32 },
  route: { x: 0, y: 600, w: 1024, h: 40 },
};

export const GRID = { cols: 16, rows: 10, cell: 45, originX: 8, originY: 0 };

export const COUNTS = {
  plays: 48,
  acts: 8,
  levels: 384,
  medalsPerLevel: 3,
  medals: 1152,
  coverKinds: 20,
  guardsPerLevel: 4,
};

export const BAND = {
  duration: 6.0,
  positions: [70, 240, 410],
  slant: 280,
  width: 132,
  yMin: 0,
  yMax: 452,
  ghostYMin: 210,
  ghostYMax: 440,
};

export const PRICES = {
  wait: 5,
  dash: 15,
  lure: 20,
  cart: 35,
  curtain: 45,
};

export const PRICE_LABELS = {
  wait: 'WAIT',
  dash: 'DASH',
  lure: 'PENNY LURE',
  cart: 'PROP CART',
  curtain: 'CURTAIN LINE',
};

export const GUARD_NAMES = ['Ivo', 'Mara', 'Petr', 'Sana'];
export const GUARD_ROLES = ['looker', 'dozer', 'turner', 'watcher'];

export const PLAYER = {
  radius: 11,
  speed: 165,
  dashSpeed: 430,
  dashTime: 0.18,
  dashCooldown: 0.9,
  waitTime: 1.2,
  waitScale: 4,
  lureTime: 2.2,
  lureCooldown: 4.0,
  cartTime: 5.0,
  cartCooldown: 8.0,
  cartRangeFactor: 0.65,
  curtainCooldown: 6.0,
  pickupRadius: 25,
  exitRadius: 26,
};

export const DETECTION = {
  nearMissAt: 55,
  alarmAt: 100,
  awareRateNear: 100,
  awareRateFar: 58,
  coolRate: 27,
  waryGain: 16,
  waryDecay: 3.8,
  waryAlarm: 100,
};

export const COLORS = {
  bg: '#120a19',
  bgDeep: '#090510',
  header: '#1c0f26',
  headerEdge: '#402352',
  floor: '#7b3f47',
  floorAlt: '#874850',
  floorLine: '#5d2c35',
  floorGlow: '#a45b5e',
  bandFill: 'rgba(42, 39, 150, 0.78)',
  bandDeep: '#24227f',
  bandEdge: '#63ddff',
  bandGlow: 'rgba(99, 221, 255, 0.24)',
  ghost: '#9ceaff',
  ghostFill: 'rgba(156, 234, 255, 0.08)',
  cone: 'rgba(225, 35, 54, 0.86)',
  coneEdge: '#ff7b82',
  coneCore: 'rgba(255, 92, 102, 0.34)',
  cream: '#fff1d6',
  creamDim: '#e6d2b2',
  ink: '#2a1620',
  inkSoft: '#5b3a45',
  gold: '#ffc83d',
  goldDeep: '#a86a0a',
  goldGlow: 'rgba(255, 200, 61, 0.38)',
  green: '#3ce27d',
  greenDeep: '#0c6e3d',
  greenGlow: 'rgba(60, 226, 125, 0.35)',
  red: '#ff4d5e',
  redDeep: '#9c1c2b',
  rose: '#e98a9c',
  violet: '#a47bff',
  teal: '#4fd1c5',
  rail: '#1a0f24',
  panel: '#24152f',
  panelAlt: '#2d1b3b',
  panelEdge: '#4d2f60',
  muted: '#b9a3c6',
  dim: '#7f6b8d',
  white: '#fffaf0',
  shadow: 'rgba(6, 2, 12, 0.55)',
};

export const FONT = {
  ui: '"Segoe UI", "Trebuchet MS", Arial, sans-serif',
  display: 'Georgia, "Times New Roman", serif',
  mono: 'Consolas, "Courier New", monospace',
};

export const SAVE_KEY = 'thirdBell.save.v1';
