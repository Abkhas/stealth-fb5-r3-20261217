// Time-expanded BFS bot. It plans on a 0.1s grid, keeps a 7-degree / 12px / 6px safety margin,
// then replays the plan through the real 60 Hz simulation to measure peak seen-percent.
import { BAND, GRID, PLAYER } from '../config.js';
import { cellCenter, cellWalkable, coverRects, lineOfSight } from '../world/grid.js';
import { guardStateAt } from '../world/patrols.js';
import { createRun, updateRun } from '../sim/simulation.js';

const TICK = 0.1;
const MOVE_TICKS = 3;
const HALF_TICK = 0.05;
const COLS = GRID.cols;
const ROWS = GRID.rows;
const CELLS = COLS * ROWS;
const BAND_MARGIN = 8;
const ANGLE_MARGIN = (10 * Math.PI) / 180;
const RANGE_MARGIN = 18;
const HORIZON = 96;
const TICKS = Math.round(HORIZON / TICK);
const BOT_SPEED = 150;
const BOT_SPEED_SCALE = BOT_SPEED / PLAYER.speed;

function encode(tick, cell, hasCrown) {
  return ((tick * CELLS + cell) << 1) | (hasCrown ? 1 : 0);
}

function decode(key) {
  const hasCrown = (key & 1) === 1;
  const rest = key >>> 1;
  return { cell: rest % CELLS, tick: Math.floor(rest / CELLS), hasCrown };
}

function buildGuardTable(level) {
  const halfTicks = TICKS * 2 + 1;
  return level.guards.map((guard) => {
    const arr = new Array(halfTicks);
    for (let k = 0; k < halfTicks; k++) {
      const st = guardStateAt(guard, k * HALF_TICK);
      arr[k] = { x: st.x, y: st.y, facing: st.facing, range: st.range };
    }
    return arr;
  });
}

function makeSafety(level, guardTable) {
  const rects = coverRects(level);
  const guards = level.guards;
  const playH = 452;
  return function safe(t, x, y) {
    const cyc = ((t % 18) + 18) % 18;
    const idx = Math.floor(cyc / 6);
    const xb = BAND.positions[idx];
    const left = xb + BAND.slant * (1 - y / playH) + BAND_MARGIN;
    if (x >= left && x <= left + BAND.width - BAND_MARGIN * 2) return true;
    const k = Math.round(t * 20);
    for (let i = 0; i < guards.length; i++) {
      const st = guardTable[i][k];
      if (!st || st.range <= 0) continue;
      const dx = x - st.x;
      const dy = y - st.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 14) return false;
      if (dist > st.range + RANGE_MARGIN) continue;
      let diff = Math.atan2(dy, dx) - st.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > guards[i].halfAngle + ANGLE_MARGIN) continue;
      if (lineOfSight(level, st.x, st.y, x, y, rects)) return false;
    }
    return true;
  };
}

export function solveLevel(level, opts = {}) {
  const horizon = opts.horizon ?? HORIZON;
  const ticks = Math.round(horizon / TICK);
  const guardTable = buildGuardTable(level);
  const safe = makeSafety(level, guardTable);
  const startCell = level.start.row * COLS + level.start.col;
  const crownCell = level.crown.row * COLS + level.crown.col;
  const exitCell = level.exit.row * COLS + level.exit.col;
  const startPos = cellCenter(level.start.col, level.start.row);
  if (!safe(0, startPos.x, startPos.y)) {
    return { solved: false, reason: 'start is not safe at t=0', actions: [], time: 0 };
  }
  const buckets = Array.from({ length: ticks + 1 }, () => []);
  const visited = new Set();
  const parent = new Map();
  const startKey = encode(0, startCell, false);
  visited.add(startKey);
  buckets[0].push(startKey);
  let goalKey = -1;

  outer: for (let tick = 0; tick <= ticks; tick++) {
    const bucket = buckets[tick];
    for (let bi = 0; bi < bucket.length; bi++) {
      const key = bucket[bi];
      const { cell, hasCrown } = decode(key);
      if (cell === exitCell && hasCrown) {
        goalKey = key;
        break outer;
      }
      const col = cell % COLS;
      const row = Math.floor(cell / COLS);
      const from = cellCenter(col, row);
      const t0 = tick * TICK;
      // Wait 0.1 s.
      if (tick + 1 <= ticks) {
        const nt = tick + 1;
        const nCrown = hasCrown || cell === crownCell;
        if (safe(t0 + HALF_TICK, from.x, from.y) && safe(nt * TICK, from.x, from.y)) {
          const nk = encode(nt, cell, nCrown);
          if (!visited.has(nk)) {
            visited.add(nk);
            parent.set(nk, { prev: key, type: 'wait', cell: [col, row] });
            buckets[nt].push(nk);
          }
        }
      }
      // Move to an adjacent walkable cell in 0.3 s.
      if (tick + MOVE_TICKS <= ticks) {
        const nt = tick + MOVE_TICKS;
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nc = col + dc;
          const nr = row + dr;
          if (!cellWalkable(level, nc, nr)) continue;
          const to = cellCenter(nc, nr);
          let ok = true;
          for (let s = 1; s <= 6; s++) {
            const k = s / 6;
            const px = from.x + (to.x - from.x) * k;
            const py = from.y + (to.y - from.y) * k;
            if (!safe(t0 + s * HALF_TICK, px, py)) {
              ok = false;
              break;
            }
          }
          if (!ok) continue;
          const ncell = nr * COLS + nc;
          const nCrown = hasCrown || ncell === crownCell;
          const nk = encode(nt, ncell, nCrown);
          if (!visited.has(nk)) {
            visited.add(nk);
            parent.set(nk, { prev: key, type: 'move', from: [col, row], to: [nc, nr] });
            buckets[nt].push(nk);
          }
        }
      }
    }
  }

  if (goalKey < 0) {
    return { solved: false, reason: `no safe route within ${horizon}s`, actions: [], time: 0, explored: visited.size };
  }
  const actions = [];
  let key = goalKey;
  while (key !== startKey) {
    const p = parent.get(key);
    if (!p) break;
    if (p.type === 'wait') actions.push({ type: 'wait', cell: p.cell });
    else actions.push({ type: 'move', from: p.from, to: p.to });
    key = p.prev;
  }
  actions.reverse();
  const goal = decode(goalKey);
  return {
    solved: true,
    actions,
    time: goal.tick * TICK,
    plannedTime: goal.tick * TICK,
    explored: visited.size,
  };
}

// Replay a solved action list through the real 60 Hz run simulation.
export function simulateActions(level, actions, opts = {}) {
  const run = createRun(level, opts);
  const dt = 1 / 60;
  let idx = 0;
  let acc = 0;
  let steps = 0;
  const maxSteps = 60 * 200;
  while (run.status === 'playing' && idx < actions.length && steps < maxSteps) {
    const act = actions[idx];
    let mv = { x: 0, y: 0 };
    if (act.type === 'move') {
      const target = cellCenter(act.to[0], act.to[1]);
      const dx = target.x - run.player.x;
      const dy = target.y - run.player.y;
      const len = Math.hypot(dx, dy);
      if (len > 1e-6) mv = { x: dx / len, y: dy / len };
    }
    updateRun(run, dt, { x: mv.x, y: mv.y, speedScale: BOT_SPEED_SCALE });
    acc += dt;
    const dur = act.type === 'wait' ? 0.1 : 0.3;
    if (acc >= dur - 1e-6) {
      idx += 1;
      acc = 0;
    }
    steps += 1;
  }
  // If the plan finished exactly on the exit cell, allow a hair more time for pickup/exit checks.
  if (run.status === 'playing' && idx >= actions.length) {
    for (let i = 0; i < 12 && run.status === 'playing'; i++) {
      updateRun(run, dt, { x: 0, y: 0, speedScale: 1 });
    }
  }
  return {
    status: run.status,
    won: run.status === 'won',
    time: run.elapsed,
    spent: run.player.spent,
    peakSeen: run.det.peakSeen,
    nearMisses: run.det.nearMisses,
    wary: run.det.wary,
    result: run.result,
    steps,
  };
}

export function solveAndSimulate(level) {
  const plan = solveLevel(level);
  if (!plan.solved) {
    return { id: level.id, solved: false, reason: plan.reason, peakSeen: 100, time: 0, actions: [] };
  }
  const sim = simulateActions(level, plan.actions);
  return {
    id: level.id,
    solved: sim.won,
    planTime: plan.time,
    time: sim.time,
    peakSeen: sim.peakSeen,
    nearMisses: sim.nearMisses,
    spent: sim.spent,
    actions: plan.actions,
    reason: sim.won ? '' : `replay ended ${sim.status}`,
    result: sim.result,
  };
}
