// Playfield renderer: stage floor, cover, curtain band, ghost band, cones, crown, EXIT, actors and world pills.
import { BAND, COLORS, FONT, LAYOUT, GRID } from '../config.js';
import { coverRects, cellCenter } from '../world/grid.js';
import { bandPolygon, bandStateAt, pointInBand } from '../world/curtainClock.js';
import { conePolygon } from '../world/visionCones.js';
import { drawCoverBlock } from '../levels/coverKinds.js';
import { bandNow } from '../sim/simulation.js';
import {
  fillRound, drawText, drawPill, drawCrownShape, drawMouseActor, drawGuardActor, drawSpeakerIcon, textWidth, roundRectPath,
} from './theme.js';

const ROLE_COLORS = ['#ffc83d', '#a47bff', '#4fd1c5', '#ff8fa3'];
const PF = LAYOUT.playfield;
const H = PF.h;
const DEG = Math.PI / 180;

function drawFloor(ctx) {
  ctx.fillStyle = COLORS.floor;
  ctx.fillRect(0, 0, PF.w, H);
  for (let r = 0; r < GRID.rows; r++) {
    const y = r * GRID.cell;
    ctx.fillStyle = r % 2 === 0 ? COLORS.floor : COLORS.floorAlt;
    ctx.fillRect(0, y, PF.w, GRID.cell);
    // plank seams
    ctx.strokeStyle = 'rgba(70, 28, 38, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(PF.w, y + 0.5);
    ctx.stroke();
    for (let c = 0; c < GRID.cols; c += 2) {
      const sx = GRID.originX + c * GRID.cell + (r % 2 ? GRID.cell / 2 : 0);
      ctx.beginPath();
      ctx.moveTo(sx + 0.5, y + 2);
      ctx.lineTo(sx + 0.5, y + GRID.cell - 2);
      ctx.stroke();
    }
  }
  // soft wood grain streaks
  ctx.save();
  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 26; i++) {
    const gy = (i * 73) % H;
    const gx = (i * 137) % PF.w;
    ctx.strokeStyle = i % 2 ? '#ffd2b0' : '#3a151d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 42 + (i % 5) * 12, gy + ((i % 3) - 1) * 2);
    ctx.stroke();
  }
  ctx.restore();
  // grid dots at cell corners for stealth readability
  ctx.fillStyle = 'rgba(255, 230, 205, 0.13)';
  for (let r = 0; r <= GRID.rows; r++) {
    for (let c = 0; c <= GRID.cols; c++) {
      ctx.beginPath();
      ctx.arc(GRID.originX + c * GRID.cell, r * GRID.cell, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // edge vignette
  const vg = ctx.createRadialGradient(PF.w / 2, H / 2, 120, PF.w / 2, H / 2, 520);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(18, 6, 24, 0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, PF.w, H);
}

function drawBand(ctx, xBottom, yMin, yMax, opts = {}) {
  const { ghost = false } = opts;
  const pts = bandPolygon(xBottom, yMin, yMax);
  ctx.save();
  roundRectPath(ctx, 0, 0, 0, 0, 0);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  if (ghost) {
    ctx.fillStyle = 'rgba(108, 214, 255, 0.11)';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(156, 234, 255, 0.16)';
    ctx.lineWidth = 2;
    for (let y = yMin - 200; y < yMax + 200; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(PF.w, y + 190);
      ctx.stroke();
    }
    ctx.restore();
    ctx.setLineDash([9, 7]);
    ctx.strokeStyle = COLORS.ghost;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const grad = ctx.createLinearGradient(pts[0].x, 0, pts[1].x, H);
    grad.addColorStop(0, 'rgba(52, 48, 178, 0.86)');
    grad.addColorStop(0.5, 'rgba(35, 32, 138, 0.82)');
    grad.addColorStop(1, 'rgba(26, 24, 104, 0.86)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.save();
    ctx.clip();
    // inner sheen stripes
    ctx.strokeStyle = 'rgba(120, 226, 255, 0.18)';
    ctx.lineWidth = 3;
    for (let y = -40; y < H + 60; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(PF.w, y - 150);
      ctx.stroke();
    }
    const edgeGlowL = ctx.createLinearGradient(pts[3].x - 18, 0, pts[3].x + 12, 0);
    edgeGlowL.addColorStop(0, 'rgba(99, 221, 255, 0)');
    edgeGlowL.addColorStop(1, 'rgba(99, 221, 255, 0.25)');
    ctx.fillStyle = edgeGlowL;
    ctx.fillRect(pts[3].x - 18, 0, 30, H);
    ctx.restore();
    ctx.shadowColor = COLORS.bandEdge;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = COLORS.bandEdge;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // bright inner edge line
    ctx.strokeStyle = 'rgba(210, 248, 255, 0.75)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawGhostLabel(ctx, state, ghost, label) {
  const cx = (bandPolygon(ghost.nextXBottom, ghost.ghostYMin, ghost.ghostYMax)[0].x + bandPolygon(ghost.nextXBottom, ghost.ghostYMin, ghost.ghostYMax)[1].x) / 2;
  const text = label || `NEXT SHADOW BAND → in ${ghost.timeLeft.toFixed(1)} s`;
  const w = textWidth(ctx, text, 10.5, 800) + 22;
  const x = Math.max(8, Math.min(PF.w - w - 8, cx - w / 2));
  const y = ghost.ghostYMin - 15;
  fillRound(ctx, x + 1, y + 2, w, 22, 11, 'rgba(6, 2, 12, 0.5)');
  fillRound(ctx, x, y, w, 22, 11, '#1b1a5c', COLORS.ghost, 1.6);
  ctx.save();
  ctx.fillStyle = COLORS.ghost;
  ctx.beginPath();
  ctx.moveTo(x + 9, y + 11);
  ctx.lineTo(x + 14, y + 7);
  ctx.lineTo(x + 14, y + 15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawText(ctx, text, x + 18, y + 11.5, { size: 10.5, weight: 800, color: '#d8f7ff', baseline: 'middle' });
}

function drawCone(ctx, guard, st, rects, index) {
  const half = guard.halfAngle ?? 26 * DEG;
  if (!st || st.range <= 0) {
    // distracted guard: dashed violet ring instead of a cone
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = COLORS.violet;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(st.x, st.y, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const pts = conePolygon({ ...st, halfAngle: half }, rects, 26);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  const grad = ctx.createRadialGradient(st.x, st.y, 6, st.x, st.y, st.range);
  grad.addColorStop(0, 'rgba(255, 96, 104, 0.96)');
  grad.addColorStop(0.55, 'rgba(232, 42, 62, 0.88)');
  grad.addColorStop(1, 'rgba(214, 24, 48, 0.80)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = COLORS.coneEdge;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // inner hot core for depth
  const corePts = conePolygon({ ...st, halfAngle: half * 0.5, range: st.range * 0.72 }, rects, 18);
  ctx.beginPath();
  ctx.moveTo(corePts[0].x, corePts[0].y);
  for (let i = 1; i < corePts.length; i++) ctx.lineTo(corePts[i].x, corePts[i].y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 142, 148, 0.22)';
  ctx.fill();
  ctx.restore();
}

function drawCrown(ctx, state) {
  const { x, y } = state.crownPos;
  if (state.player.hasCrown) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 200, 61, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    drawText(ctx, 'CROWN LIFTED', x, y + 4, { size: 9, weight: 800, color: COLORS.gold, align: 'center', baseline: 'middle' });
    return;
  }
  // pedestal glow
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 4, x, y, 62);
  g.addColorStop(0, 'rgba(255, 214, 102, 0.42)');
  g.addColorStop(0.6, 'rgba(255, 200, 61, 0.14)');
  g.addColorStop(1, 'rgba(255, 200, 61, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // pulsing rings
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 220, 120, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawCrownShape(ctx, x, y - 2, 66, { glow: true });
  // sparkles
  for (const [dx, dy, r] of [[-34, -24, 4], [33, -20, 3.2], [30, 24, 2.6], [-28, 22, 2.4]]) {
    drawText(ctx, '✦', x + dx, y + dy, { size: r * 3.2, color: '#fff3b0', align: 'center', baseline: 'middle' });
  }
  // dollar tag
  const tag = `$${state.level.crownValue.toLocaleString('en-US')}`;
  const tw = textWidth(ctx, tag, 13.5, 800) + 26;
  const tx = x - tw / 2;
  const ty = y + 35;
  fillRound(ctx, tx + 1, ty + 2, tw, 24, 8, 'rgba(6, 2, 12, 0.5)');
  fillRound(ctx, tx, ty, tw, 24, 8, COLORS.gold, '#7a4a08', 1.6);
  drawText(ctx, tag, x, ty + 12.5, { size: 13.5, weight: 800, color: '#3a2204', align: 'center', baseline: 'middle' });
}

function drawExit(ctx, state) {
  const { x, y } = state.exitPos;
  const w = 106;
  const h = 44;
  const bx = x - w / 2;
  const by = y - h / 2;
  const active = state.player.hasCrown;
  ctx.save();
  ctx.shadowColor = COLORS.green;
  ctx.shadowBlur = active ? 22 : 12;
  fillRound(ctx, bx, by, w, h, 10, COLORS.green, '#064d2a', 3);
  ctx.restore();
  fillRound(ctx, bx + 3, by + 3, w - 6, 13, 6, 'rgba(255,255,255,0.28)');
  // door arrow
  ctx.save();
  ctx.fillStyle = '#063d22';
  ctx.beginPath();
  ctx.moveTo(bx + 10, by + 22);
  ctx.lineTo(bx + 22, by + 22);
  ctx.lineTo(bx + 22, by + 17);
  ctx.lineTo(bx + 32, by + 26);
  ctx.lineTo(bx + 22, by + 35);
  ctx.lineTo(bx + 22, by + 30);
  ctx.lineTo(bx + 10, by + 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawText(ctx, 'EXIT', bx + 66, by + 24, { size: 19, weight: 900, color: '#042e19', align: 'center', baseline: 'middle' });
  if (active) {
    drawText(ctx, 'GO', bx + 66, by + 37, { size: 8, weight: 800, color: '#063d22', align: 'center', baseline: 'middle' });
  }
}

function guardPillData(state, index) {
  const meta = state.shotMeta;
  if (meta && meta.guardPills && meta.guardPills[index]) return meta.guardPills[index];
  const guard = state.guards[index];
  const st = state.guardStates[index];
  const pct = Math.round(state.det.awareness[index]);
  let line2 = '';
  if (st.distracted) line2 = 'lured away';
  else if (pct >= 55) line2 = 'suspicious — back off';
  else if (pct > 0) line2 = 'cooling down';
  else {
    const info = guardPhaseInfoSafe(guard, state.time);
    if (guard.role === 'dozer') line2 = info.mode.startsWith('pause') ? `dozes · wakes ${info.timeLeft.toFixed(1)} s` : `strolls · dozes ${info.timeLeft.toFixed(1)} s`;
    else if (guard.role === 'looker') line2 = info.mode.startsWith('pause') ? `looks away ${info.timeLeft.toFixed(1)} s` : `sweeps · turns ${info.timeLeft.toFixed(1)} s`;
    else if (guard.role === 'turner') line2 = `turns ${info.timeLeft.toFixed(1)} s`;
    else line2 = `watches · ${info.timeLeft.toFixed(1)} s`;
  }
  return { line1: `${guard.name.toUpperCase()} · ${pct}%`, line2, pct, color: ROLE_COLORS[index] };
}

function guardPhaseInfoSafe(guard, time) {
  // local copy to avoid importing patrols into the renderer's hot path
  const [a, b] = guard.lane.map(([c, r]) => cellCenter(c, r));
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const travel = length / guard.speed;
  const cycle = 2 * (guard.pause + travel);
  let u = ((time + guard.phase) % cycle + cycle) % cycle;
  if (u < guard.pause) return { mode: 'pauseA', timeLeft: guard.pause - u };
  u -= guard.pause;
  if (u < travel) return { mode: 'moveAB', timeLeft: travel - u };
  u -= travel;
  if (u < guard.pause) return { mode: 'pauseB', timeLeft: guard.pause - u };
  u -= guard.pause;
  return { mode: 'moveBA', timeLeft: Math.max(0, travel - u) };
}

function drawGuardPill(ctx, x, y, data, index) {
  const w = 160;
  const h = 36;
  const color = data.color || ROLE_COLORS[index];
  fillRound(ctx, x + 1, y + 2, w, h, 9, 'rgba(6, 2, 12, 0.5)');
  fillRound(ctx, x, y, w, h, 9, '#fff1d6', color, 2);
  // left accent strip
  fillRound(ctx, x + 1, y + 1, 6, h - 2, 4, color);
  drawText(ctx, data.line1, x + 13, y + 12, { size: 10.5, weight: 900, color: COLORS.ink, baseline: 'middle' });
  // tiny percent bar on the right of line 1
  const pct = Math.max(0, Math.min(100, data.pct ?? 0));
  fillRound(ctx, x + w - 44, y + 8, 34, 6, 3, '#d9c3a4');
  if (pct > 0) fillRound(ctx, x + w - 44, y + 8, Math.max(3, (34 * pct) / 100), 6, 3, pct >= 55 ? COLORS.red : COLORS.gold);
  if (data.question) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 20, y + 25.5, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = '#7b4bd6';
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '900 10px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x + 20, y + 26);
    ctx.restore();
    drawText(ctx, data.line2, x + 31, y + 25.5, { size: 10.5, weight: 700, color: COLORS.inkSoft, baseline: 'middle' });
  } else {
    drawText(ctx, data.line2, x + 13, y + 25.5, { size: 10.5, weight: 700, color: COLORS.inkSoft, baseline: 'middle' });
  }
}

function pillPosForGuard(state, index) {
  const meta = state.shotMeta;
  if (meta && meta.guardPillPos && meta.guardPillPos[index]) return meta.guardPillPos[index];
  const st = state.guardStates[index];
  const w = 160;
  const h = 36;
  let x = st.x - w / 2;
  let y = st.y - 54;
  if (y < 50) y = st.y + 24;
  x = Math.max(6, Math.min(PF.w - w - 6, x));
  y = Math.max(6, Math.min(H - h - 6, y));
  return { x, y };
}

function drawPlayerPill(ctx, state) {
  const meta = state.shotMeta;
  const p = state.player;
  const hidden = pointInBand(p.x, p.y, bandNow(state));
  const label = meta?.playerLabel || (hidden ? 'YOU · in curtain shadow = hidden' : 'YOU · exposed — reach the shadow!');
  const fill = meta ? '#fff1d6' : hidden ? '#e9fff2' : '#ffe9e9';
  const stroke = meta ? COLORS.bandEdge : hidden ? COLORS.green : COLORS.red;
  const w = textWidth(ctx, label, 10.5, 800) + 34;
  const x = Math.max(6, Math.min(PF.w - w - 6, p.x - w / 2));
  const y = Math.min(H - 28, p.y + 24);
  fillRound(ctx, x + 1, y + 2, w, 24, 12, 'rgba(6, 2, 12, 0.5)');
  fillRound(ctx, x, y, w, 24, 12, fill, stroke, 2);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 13, y + 12, 5, 0, Math.PI * 2);
  ctx.fillStyle = hidden ? COLORS.green : COLORS.red;
  ctx.fill();
  ctx.restore();
  drawText(ctx, label, x + 23, y + 12.5, { size: 10.5, weight: 800, color: COLORS.ink, baseline: 'middle' });
}

export function drawPlayfield(ctx, state) {
  const level = state.level;
  const rects = state.rects ?? coverRects(level);
  const band = bandNow(state);
  const ghost = { ...band, ghostXBottom: band.nextXBottom, ghostYMin: BAND.ghostYMin, ghostYMax: BAND.ghostYMax };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, PF.y, PF.w, H);
  ctx.clip();
  ctx.translate(0, PF.y);
  drawFloor(ctx);
  drawBand(ctx, band.xBottom, 0, H, { ghost: false });
  drawBand(ctx, band.nextXBottom, BAND.ghostYMin, BAND.ghostYMax, { ghost: true });
  // cover blocks
  for (const b of level.cover) {
    const x = GRID.originX + b.col * GRID.cell;
    const y = b.row * GRID.cell;
    drawCoverBlock(ctx, b.kind, x, y, b.w * GRID.cell, b.h * GRID.cell);
  }
  // cones under actors and objectives
  for (let i = 0; i < state.guards.length; i++) {
    drawCone(ctx, state.guards[i], state.guardStates[i], rects, i);
  }
  drawGhostLabel(ctx, state, ghost, state.shotMeta?.ghostLabel);
  drawCrown(ctx, state);
  drawExit(ctx, state);
  // guards
  for (let i = 0; i < state.guards.length; i++) {
    const st = state.guardStates[i];
    const pct = state.shotMeta?.guardPills ? state.shotMeta.guardPills[i].pct : state.det.awareness[i];
    drawGuardActor(ctx, st.x, st.y, {
      radius: 12,
      facing: st.facing,
      color: ROLE_COLORS[i],
      name: state.guards[i].name,
      suspicious: pct >= 55,
      distracted: !!st.distracted,
    });
  }
  // player
  const hidden = pointInBand(state.player.x, state.player.y, band);
  if (hidden) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(99, 221, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(state.player.x, state.player.y, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  drawMouseActor(ctx, state.player.x, state.player.y, {
    radius: 11,
    hidden,
    facing: state.player.facing,
    hasCrown: state.player.hasCrown,
  });
  // guard pills
  for (let i = 0; i < state.guards.length; i++) {
    const pos = pillPosForGuard(state, i);
    drawGuardPill(ctx, pos.x, pos.y, guardPillData(state, i), i);
  }
  drawPlayerPill(ctx, state);
  ctx.restore();
  // playfield frame
  ctx.save();
  ctx.strokeStyle = '#3c2148';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, PF.y + 1, PF.w - 2, H - 2);
  ctx.restore();
}
