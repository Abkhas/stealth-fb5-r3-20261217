// Builds all 384 levels deterministically from eight templates, rotated cover kinds and patrol lanes.
import { COUNTS, GUARD_NAMES, GUARD_ROLES } from '../config.js';
import { hashString, mulberry32, shuffle } from '../random.js';
import { COVER_TEMPLATES, GUARD_LANES } from './levelTemplates.js';
import { COVER_KINDS } from './coverKinds.js';
import { ACTS, PLAYS, decodeLevelNumber, playTitle } from './levelCatalog.js';
import { cellCenter, cellWalkable, coverRects, lineOfSight } from '../world/grid.js';
import { guardCycle, guardStateAt } from '../world/patrols.js';
import { pointInCone } from '../world/visionCones.js';

const DEG = Math.PI / 180;

function laneCells(lane) {
  const [a, b] = lane;
  const dc = Math.sign(b[0] - a[0]);
  const dr = Math.sign(b[1] - a[1]);
  const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
  const out = [];
  for (let i = 0; i <= steps; i++) out.push([a[0] + dc * i, a[1] + dr * i]);
  return out;
}

function laneUsable(level, lane, start, crown, exit) {
  for (const [col, row] of laneCells(lane)) {
    if (!cellWalkable(level, col, row)) return false;
    if (col === start.col && row === start.row) return false;
    if (col === crown.col && row === crown.row) return false;
    if (col === exit.col && row === exit.row) return false;
  }
  return true;
}

function buildGuard(index, lane, rng, level) {
  const role = GUARD_ROLES[index];
  let halfAngle = (22 + rng() * 5) * DEG;
  let range = 108 + rng() * 24;
  let speed = 30 + rng() * 11;
  let pause = 1.0 + rng() * 0.7;
  if (role === 'looker') range *= 1.07;
  if (role === 'dozer') pause *= 1.35;
  if (role === 'turner') speed *= 1.15;
  if (role === 'watcher') halfAngle += 2 * DEG;
  const guard = {
    id: index,
    name: GUARD_NAMES[index],
    role,
    lane: lane.cells.map(([c, r]) => [c, r]),
    laneName: lane.name,
    halfAngle,
    range,
    speed,
    pause,
    phase: 0,
    idleFacing: 0,
  };
  const { cycle } = guardCycle(guard);
  guard.phase = rng() * cycle;
  return guard;
}

function guardSeesStart(level, guard) {
  const start = cellCenter(level.start.col, level.start.row);
  const state = guardStateAt(guard, 0);
  const marginAngle = (10 * Math.PI) / 180;
  if (!pointInCone(start.x, start.y, state.x, state.y, state.facing, guard.halfAngle + marginAngle, state.range + 18)) return false;
  return lineOfSight(level, state.x, state.y, start.x, start.y, coverRects(level));
}

function shortestPathCells(level) {
  const { cols, rows } = { cols: 16, rows: 10 };
  const walk = (c, r) => cellWalkable(level, c, r);
  const bfs = (from, to) => {
    const dist = new Map();
    const key = (c, r) => r * cols + c;
    const q = [[from.col, from.row]];
    dist.set(key(from.col, from.row), 0);
    for (let qi = 0; qi < q.length; qi++) {
      const [c, r] = q[qi];
      if (c === to.col && r === to.row) return dist.get(key(c, r));
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
        if (!walk(nc, nr)) continue;
        const k = key(nc, nr);
        if (dist.has(k)) continue;
        dist.set(k, dist.get(key(c, r)) + 1);
        q.push([nc, nr]);
      }
    }
    return Infinity;
  };
  return bfs(level.start, level.crown) + bfs(level.crown, level.exit);
}

function makeCoverLevel(n) {
  const { playIndex, actIndex } = decodeLevelNumber(n);
  const act = ACTS[actIndex - 1];
  const level = {
    id: n,
    playIndex,
    actIndex,
    play: playTitle(playIndex),
    actRoman: act.roman,
    actName: act.name,
    title: `${playTitle(playIndex)} · ${act.roman} ${act.name}`,
    template: 'Grand Cover',
    templateIndex: -1,
    start: { col: 1, row: 4 },
    crown: { col: 9, row: 2 },
    exit: { col: 14, row: 8 },
    cover: [
      { kind: 0, col: 6, row: 1, w: 2, h: 2 },
      { kind: 1, col: 0, row: 8, w: 2, h: 2 },
      { kind: 2, col: 13, row: 6, w: 2, h: 2 },
      { kind: 3, col: 2, row: 7, w: 2, h: 2 },
      { kind: 4, col: 0, row: 2, w: 2, h: 2 },
    ],
    guards: [
      { id: 0, name: 'Ivo', role: 'looker', lane: [[12, 0], [14, 0]], laneName: 'cover-top', halfAngle: 26 * DEG, range: 140, speed: 36, pause: 1.2, phase: 0.4, idleFacing: 190 * DEG },
      { id: 1, name: 'Mara', role: 'dozer', lane: [[8, 4], [12, 4]], laneName: 'cover-mid', halfAngle: 26 * DEG, range: 125, speed: 34, pause: 1.4, phase: 2.1, idleFacing: -25 * DEG },
      { id: 2, name: 'Petr', role: 'turner', lane: [[0, 0], [3, 0]], laneName: 'cover-left', halfAngle: 28 * DEG, range: 140, speed: 38, pause: 1.1, phase: 1.0, idleFacing: 180 * DEG },
      { id: 3, name: 'Sana', role: 'watcher', lane: [[8, 9], [13, 9]], laneName: 'cover-bottom', halfAngle: 28 * DEG, range: 130, speed: 32, pause: 1.5, phase: 3.0, idleFacing: 180 * DEG },
    ],
    special: 'cover',
  };
  level.crownValue = 900 + n * 20;
  level.budget = Math.floor(level.crownValue * 0.3);
  const cells = shortestPathCells(level);
  level.par = Math.max(9, Math.round(cells * 0.4 + 5));
  level.coverKindIds = [...new Set(level.cover.map((b) => b.kind))];
  return level;
}

export function buildLevel(n) {
  if (n === 12) return makeCoverLevel(n);
  const { playIndex, actIndex } = decodeLevelNumber(n);
  const act = ACTS[actIndex - 1];
  const template = COVER_TEMPLATES[(n - 1) % COVER_TEMPLATES.length];
  const rng = mulberry32(hashString(`third-bell-level-${n}-${playIndex}-${actIndex}`));
  const level = {
    id: n,
    playIndex,
    actIndex,
    play: playTitle(playIndex),
    actRoman: act.roman,
    actName: act.name,
    title: `${playTitle(playIndex)} · ${act.roman} ${act.name}`,
    template: template.name,
    templateIndex: (n - 1) % COVER_TEMPLATES.length,
    start: { col: template.start[0], row: template.start[1] },
    crown: { col: template.crown[0], row: template.crown[1] },
    exit: { col: template.exit[0], row: template.exit[1] },
    cover: template.blocks.map((b, i) => ({
      kind: (b.kind + (playIndex - 1) * 3 + (actIndex - 1) * 5 + i) % COVER_KINDS.length,
      col: b.col,
      row: b.row,
      w: b.w,
      h: b.h,
    })),
    guards: [],
    special: null,
  };
  const usable = GUARD_LANES.filter((lane) => laneUsable(level, lane.cells, level.start, level.crown, level.exit));
  let picked = [];
  for (let attempt = 0; attempt < 40 && picked.length < 4; attempt++) {
    const pool = shuffle(rng, usable);
    const chosen = [];
    const usedNames = new Set();
    for (const lane of pool) {
      if (chosen.length >= 4) break;
      if (usedNames.has(lane.name)) continue;
      const guard = buildGuard(chosen.length, lane, rng, level);
      const probe = { ...level, guards: [...chosen, guard] };
      if (guardSeesStart(probe, guard)) continue;
      chosen.push(guard);
      usedNames.add(lane.name);
    }
    if (chosen.length === 4) picked = chosen;
  }
  if (picked.length < 4) {
    // Deterministic fallback: the always-clear stage perimeter lanes.
    const fallback = ['top-right', 'right-lower', 'bottom-right', 'lower-left'];
    picked = fallback.map((name, i) => buildGuard(i, GUARD_LANES.find((l) => l.name === name), rng, level));
  }
  level.guards = picked;
  level.crownValue = 900 + n * 20;
  level.budget = Math.floor(level.crownValue * 0.3);
  const cells = shortestPathCells(level);
  level.par = Math.max(9, Math.round(cells * 0.4 + 5));
  level.coverKindIds = [...new Set(level.cover.map((b) => b.kind))];
  return level;
}

let cache = null;
export function allLevels() {
  if (!cache) {
    cache = [];
    for (let n = 1; n <= COUNTS.levels; n++) cache.push(buildLevel(n));
  }
  return cache;
}

export function getLevel(n) {
  const clamped = Math.max(1, Math.min(COUNTS.levels, Math.floor(n)));
  return allLevels()[clamped - 1];
}

export function coverKindUsage() {
  const used = new Set();
  for (const level of allLevels()) {
    for (const b of level.cover) used.add(b.kind);
  }
  return [...used].sort((a, b) => a - b);
}

export function totalMedalsPossible() {
  return allLevels().length * 3;
}
