// HUD renderer: header, headline pill, audio cue, rail panels, wary strip, footer arithmetic, controls and route strip.
import { COLORS, FONT, LAYOUT, PRICES, COUNTS, BAND } from '../config.js';
import { guardPhaseInfo } from '../world/patrols.js';
import { bandNow } from '../sim/simulation.js';
import { drawCrownShape, drawSpeakerIcon, drawKeycap, drawText, fillRound, textWidth, roundRectPath, drawMedal } from './theme.js';

const ROLE_COLORS = ['#ffc83d', '#a47bff', '#4fd1c5', '#ff8fa3'];
const ROLE_NAMES = ['Ivo', 'Mara', 'Petr', 'Sana'];

function drawHeader(ctx, state, view) {
  const g = ctx.createLinearGradient(0, 0, 0, 44);
  g.addColorStop(0, '#241230');
  g.addColorStop(1, '#170c21');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 44);
  ctx.fillStyle = COLORS.headerEdge;
  ctx.fillRect(0, 42, 1024, 2);
  // crown emblem
  fillRound(ctx, 14, 8, 36, 28, 8, '#2d1b3b', '#5a3a70', 1.4);
  drawCrownShape(ctx, 32, 22, 24, { glow: false, jewels: false });
  drawText(ctx, 'THE THIRD BELL', 60, 21, { size: 21, weight: 800, family: FONT.display, color: COLORS.cream, baseline: 'middle', shadow: { color: 'rgba(0,0,0,0.6)', x: 1, y: 2 } });
  drawText(ctx, 'BACKSTAGE STEALTH · GRAND ORPHEUM', 61, 35, { size: 8, weight: 700, color: COLORS.muted, baseline: 'middle', letterSpacing: 1.1 });
  // play / act block
  const level = state.level;
  const playLabel = `PLAY ${level.playIndex} · ${level.play.toUpperCase()}`;
  const actLabel = `ACT ${level.actRoman} · ${level.actName.toUpperCase()}`;
  drawText(ctx, playLabel, 512, 17, { size: 13, weight: 800, family: FONT.display, color: COLORS.gold, align: 'center', baseline: 'middle' });
  drawText(ctx, actLabel, 512, 33, { size: 9.5, weight: 700, color: COLORS.creamDim, align: 'center', baseline: 'middle', letterSpacing: 0.6 });
  // right stats
  const levelNo = String(level.id).padStart(3, '0');
  drawText(ctx, `LEVEL ${level.id} / ${COUNTS.levels}`, 1008, 15, { size: 11, weight: 800, color: COLORS.cream, align: 'right', baseline: 'middle' });
  const earned = view.totalMedals ?? 0;
  drawText(ctx, `MEDALS ${earned} / ${COUNTS.medals.toLocaleString('en-US')}`, 1008, 31, { size: 9.5, weight: 700, color: COLORS.gold, align: 'right', baseline: 'middle' });
  // tiny level ticks
  ctx.save();
  ctx.fillStyle = COLORS.panelEdge;
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(716 + i * 6, 12, 3, 3);
  }
  ctx.restore();
}

function drawHeadline(ctx, state, view) {
  const meta = state.shotMeta;
  const band = bandNow(state);
  let main;
  let right;
  if (meta?.headline) {
    main = meta.headline;
    right = meta.spotlight;
  } else if (state.player.hasCrown) {
    main = `DART TO EXIT — the curtain falls in ${band.timeLeft.toFixed(1)} s`;
    right = `SPOTLIGHT IN ${band.timeLeft.toFixed(1)} s`;
  } else {
    main = `STEAL THE $${state.level.crownValue.toLocaleString('en-US')} CROWN — band moves in ${band.timeLeft.toFixed(1)} s`;
    right = `SPOTLIGHT IN ${band.timeLeft.toFixed(1)} s`;
  }
  const x = 16;
  const y = 56;
  const w = 704;
  const h = 36;
  fillRound(ctx, x + 1, y + 2, w, h, 18, 'rgba(6, 2, 12, 0.55)');
  fillRound(ctx, x, y, w, h, 18, '#fff1d6', '#d9b98c', 1.6);
  // left accent dot
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 18, y + 18, 6, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.red;
  ctx.fill();
  ctx.restore();
  // right segment
  const rw = Math.max(168, textWidth(ctx, right, 11, 800) + 26);
  const rx = x + w - rw - 4;
  fillRound(ctx, rx, y + 4, rw, h - 8, 14, '#2a1636', '#5a3a70', 1.2);
  drawText(ctx, right, rx + rw / 2, y + h / 2 + 0.5, { size: 11, weight: 800, color: COLORS.gold, align: 'center', baseline: 'middle' });
  // main text, clipped to left region
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 28, y, rx - x - 36, h);
  ctx.clip();
  drawText(ctx, main, x + 30, y + h / 2 + 0.5, { size: 14.5, weight: 800, color: COLORS.ink, baseline: 'middle' });
  ctx.restore();
}

function drawAudioPill(ctx, state, view) {
  const meta = state.shotMeta;
  let text;
  let active = false;
  if (meta?.audio) {
    text = meta.audio;
    active = true;
  } else {
    const cue = state.lastCue;
    const age = cue ? state.time - (cue.time ?? cue.at ?? 0) : 99;
    if (cue && age < 4) {
      const cost = { bell: 0, dash: 15, wait: 5, lure: 20, cart: 35, curtain: 45, nearMiss: 0, steal: 0, exit: 0 }[cue.kind] ?? 0;
      text = `AUDIO · ${cue.label} · ${cue.detail} · ${cost}W`;
      active = true;
    } else {
      text = 'AUDIO · quiet · 0W';
    }
  }
  const tw = textWidth(ctx, text, 10.5, 800);
  const w = tw + 42;
  const x = 16;
  const y = 98;
  fillRound(ctx, x + 1, y + 2, w, 24, 12, 'rgba(6, 2, 12, 0.5)');
  fillRound(ctx, x, y, w, 24, 12, active ? '#2b1a38' : '#1c1126', active ? COLORS.gold : COLORS.panelEdge, 1.5);
  drawSpeakerIcon(ctx, x + 16, y + 12, active ? COLORS.gold : COLORS.muted);
  drawText(ctx, text, x + 30, y + 12.5, { size: 10.5, weight: 800, color: active ? COLORS.cream : COLORS.muted, baseline: 'middle' });
}

function drawNextMovePanel(ctx) {
  const x = 752;
  const y = 56;
  const w = 264;
  const h = 176;
  fillRound(ctx, x, y, w, h, 8, COLORS.panel, COLORS.panelEdge, 1.5);
  drawText(ctx, 'NEXT MOVE', x + 10, y + 16, { size: 12, weight: 800, color: COLORS.gold, baseline: 'middle' });
  drawText(ctx, 'priced · press key', x + w - 10, y + 16, { size: 8.5, weight: 700, color: COLORS.dim, align: 'right', baseline: 'middle' });
  const rows = [
    { name: 'WAIT', price: PRICES.wait, key: 'SPACE', desc: 'fast-forward 1.2 s', accent: COLORS.gold, hot: true },
    { name: 'DASH', price: PRICES.dash, key: 'SHIFT', desc: 'burst 0.18 s', accent: COLORS.bandEdge, hot: false },
    { name: 'STEAL', price: 0, key: 'WALK', desc: 'crown → exit', accent: COLORS.green, hot: false },
  ];
  rows.forEach((row, i) => {
    const ry = y + 27 + i * 46;
    const rh = 42;
    fillRound(ctx, x + 8, ry + 1, w - 16, rh, 7, 'rgba(6, 2, 12, 0.4)');
    fillRound(ctx, x + 8, ry, w - 16, rh, 7, row.hot ? '#fff1d6' : '#f3e2c4', row.hot ? COLORS.gold : '#c9ad88', row.hot ? 2 : 1.2);
    // icon circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 24, ry + rh / 2, 10, 0, Math.PI * 2);
    ctx.fillStyle = row.hot ? '#ffe6a8' : '#e8d2b0';
    ctx.fill();
    ctx.strokeStyle = row.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    if (row.name === 'WAIT') {
      ctx.save();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 21, ry + 15); ctx.lineTo(x + 27, ry + 15);
      ctx.lineTo(x + 24, ry + 21); ctx.lineTo(x + 27, ry + 27);
      ctx.lineTo(x + 21, ry + 27); ctx.lineTo(x + 24, ry + 21); ctx.closePath();
      ctx.stroke();
      ctx.restore();
    } else if (row.name === 'DASH') {
      ctx.save();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 19, ry + 17); ctx.lineTo(x + 28, ry + 21); ctx.lineTo(x + 19, ry + 25);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = COLORS.ink;
      ctx.beginPath();
      ctx.arc(x + 24, ry + 21, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawText(ctx, row.name, x + 40, ry + 13, { size: 12, weight: 900, color: COLORS.ink, baseline: 'middle' });
    drawText(ctx, row.desc, x + 40, ry + 29, { size: 9, weight: 700, color: COLORS.inkSoft, baseline: 'middle' });
    // price pill
    const priceText = `$${row.price}`;
    const pw = textWidth(ctx, priceText, 11, 900) + 14;
    const px = x + w - 14 - pw;
    fillRound(ctx, px, ry + 5, pw, 17, 8, row.price === 0 ? COLORS.green : COLORS.gold, '#7a4a08', 1);
    drawText(ctx, priceText, px + pw / 2, ry + 14, { size: 11, weight: 900, color: '#2a1604', align: 'center', baseline: 'middle' });
    // keycap
    const kw = Math.max(18, textWidth(ctx, row.key, 8.5, 800) + 10);
    drawKeycap(ctx, row.key, x + w - 14 - kw, ry + 24, { size: 8.5, height: 15, padX: 5 });
  });
}

function forecastRows(state, view) {
  const meta = state.shotMeta;
  if (meta?.forecast) return meta.forecast;
  const band = bandNow(state);
  const rows = [];
  rows.push({ time: band.timeLeft, text: 'band moves to ghost', color: COLORS.bandEdge });
  rows.push({ time: band.timeLeft, text: 'spotlight sweep', color: COLORS.red });
  const sanaPct = state.det.awareness[3] || 0;
  rows.push({ time: sanaPct / 27, text: `Sana cools ${Math.round(sanaPct)}%`, color: COLORS.green });
  const mara = state.guards[1];
  const info = guardPhaseInfo(mara, state.time);
  const wake = info.mode.startsWith('pause') ? info.timeLeft : 0;
  rows.push({ time: wake, text: info.mode.startsWith('pause') ? 'Mara wakes' : 'Mara dozes', color: COLORS.violet });
  return rows;
}

function drawForecastPanel(ctx, state, view) {
  const x = 752;
  const y = 240;
  const w = 264;
  const h = 136;
  fillRound(ctx, x, y, w, h, 8, COLORS.panel, COLORS.panelEdge, 1.5);
  drawText(ctx, 'SPOTLIGHT FORECAST', x + 10, y + 16, { size: 12, weight: 800, color: COLORS.gold, baseline: 'middle' });
  drawText(ctx, '3 surfaces', x + w - 10, y + 16, { size: 8.5, weight: 700, color: COLORS.dim, align: 'right', baseline: 'middle' });
  const rows = forecastRows(state, view);
  rows.forEach((row, i) => {
    const ry = y + 30 + i * 24;
    const t = Math.max(0, row.time);
    const label = `${t.toFixed(1)}s`;
    const cw = 42;
    fillRound(ctx, x + 10, ry, cw, 19, 6, row.color === COLORS.bandEdge ? '#163a52' : row.color === COLORS.red ? '#4a1722' : row.color === COLORS.green ? '#123d2a' : '#2d1b4a', row.color, 1.2);
    drawText(ctx, label, x + 10 + cw / 2, ry + 10, { size: 10, weight: 900, family: FONT.mono, color: COLORS.cream, align: 'center', baseline: 'middle' });
    drawText(ctx, row.text, x + 60, ry + 10, { size: 10.5, weight: 700, color: COLORS.creamDim, baseline: 'middle' });
    // tiny arrow at right
    drawText(ctx, '›', x + w - 12, ry + 10, { size: 14, weight: 800, color: row.color, align: 'right', baseline: 'middle' });
  });
}

function watchRows(state, view) {
  const meta = state.shotMeta;
  if (meta?.watch) return meta.watch;
  const rows = [];
  for (let i = 0; i < 4; i++) {
    const guard = state.guards[i];
    const pct = Math.round(state.det.awareness[i] || 0);
    let label;
    const st = state.guardStates[i];
    if (st.distracted) label = 'lured away';
    else if (pct >= 55) label = 'suspicious';
    else if (pct > 0) label = 'cooling';
    else {
      const info = guardPhaseInfo(guard, state.time);
      if (guard.role === 'dozer') label = info.mode.startsWith('pause') ? `dozes · wakes ${info.timeLeft.toFixed(1)} s` : `strolls · dozes ${info.timeLeft.toFixed(1)} s`;
      else if (guard.role === 'looker') label = info.mode.startsWith('pause') ? `looks away ${info.timeLeft.toFixed(1)} s` : `sweeps · turns ${info.timeLeft.toFixed(1)} s`;
      else if (guard.role === 'turner') label = `turns ${info.timeLeft.toFixed(1)} s`;
      else label = `watches · ${info.timeLeft.toFixed(1)} s`;
    }
    rows.push({ name: ROLE_NAMES[i], state: label, pct, color: ROLE_COLORS[i] });
  }
  return rows;
}

function drawWatchPanel(ctx, state, view) {
  const x = 752;
  const y = 384;
  const w = 264;
  const h = 140;
  fillRound(ctx, x, y, w, h, 8, COLORS.panel, COLORS.panelEdge, 1.5);
  drawText(ctx, 'THE STAGEHAND WATCH', x + 10, y + 16, { size: 12, weight: 800, color: COLORS.gold, baseline: 'middle' });
  drawText(ctx, '4 guards · live', x + w - 10, y + 16, { size: 8.5, weight: 700, color: COLORS.dim, align: 'right', baseline: 'middle' });
  const rows = watchRows(state, view);
  rows.forEach((row, i) => {
    const ry = y + 27 + i * 27;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 15, ry + 9, 4, 0, Math.PI * 2);
    ctx.fillStyle = row.color || ROLE_COLORS[i];
    ctx.fill();
    ctx.restore();
    drawText(ctx, row.name, x + 24, ry + 9, { size: 10.5, weight: 800, color: COLORS.cream, baseline: 'middle' });
    drawText(ctx, row.state, x + w - 10, ry + 9, { size: 8.5, weight: 700, color: COLORS.muted, align: 'right', baseline: 'middle' });
    // bar
    const bx = x + 10;
    const by = ry + 17;
    const bw = 190;
    fillRound(ctx, bx, by, bw, 6, 3, '#3a2a45');
    const pct = Math.max(0, Math.min(100, row.pct));
    if (pct > 0) {
      fillRound(ctx, bx, by, Math.max(3, (bw * pct) / 100), 6, 3, pct >= 55 ? COLORS.red : row.color || COLORS.gold);
    }
    if (row.question) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + w - 37, ry + 20, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#7b4bd6';
      ctx.fill();
      ctx.fillStyle = '#fffaf0';
      ctx.font = '900 9px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', x + w - 37, ry + 20.5);
      ctx.restore();
      drawText(ctx, `${row.pct}%`, x + w - 10, ry + 20, { size: 9.5, weight: 800, color: COLORS.cream, align: 'right', baseline: 'middle' });
    } else {
      drawText(ctx, `${row.pct}%`, x + w - 10, ry + 20, { size: 9.5, weight: 800, color: pct >= 55 ? COLORS.red : COLORS.cream, align: 'right', baseline: 'middle' });
    }
  });
}

function drawRail(ctx, state, view) {
  const r = LAYOUT.rail;
  const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  g.addColorStop(0, '#1d1028');
  g.addColorStop(1, '#150b1e');
  fillRound(ctx, r.x, r.y, r.w, r.h, 8, g, COLORS.panelEdge, 2);
  drawNextMovePanel(ctx, state, view);
  drawForecastPanel(ctx, state, view);
  drawWatchPanel(ctx, state, view);
}

function drawWaryStrip(ctx, state, view) {
  const meta = state.shotMeta;
  const y = LAYOUT.nearMiss.y;
  const h = LAYOUT.nearMiss.h;
  ctx.fillStyle = '#1a0f24';
  ctx.fillRect(0, y, LAYOUT.nearMiss.w, h);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, y, LAYOUT.nearMiss.w, 2);
  const band = bandNow(state);
  const near = meta?.nearMiss?.count ?? state.det.nearMisses;
  const wary = Math.max(0, Math.min(100, meta?.nearMiss?.wary ?? state.det.wary));
  const recovery = meta?.nearMiss?.recovery ?? (wary > 0 ? 'recovering −3.8%/s' : 'wary steady');
  const right = meta?.nearMiss?.right ?? `spotlight ${band.timeLeft.toFixed(1)}s`;
  const cy = y + h / 2 + 1;
  // warning triangle
  ctx.save();
  ctx.fillStyle = near > 0 ? COLORS.red : COLORS.dim;
  ctx.beginPath();
  ctx.moveTo(24, cy - 8);
  ctx.lineTo(34, cy + 8);
  ctx.lineTo(14, cy + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a0f24';
  ctx.font = '900 10px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 24, cy + 2);
  ctx.restore();
  drawText(ctx, `NEAR MISS ${near}`, 42, cy, { size: 12, weight: 900, color: near > 0 ? COLORS.red : COLORS.muted, baseline: 'middle' });
  drawText(ctx, `WARY ${Math.round(wary)}%`, 132, cy, { size: 12, weight: 900, color: COLORS.cream, baseline: 'middle' });
  // bar
  const bx = 214;
  const bw = 168;
  const bh = 11;
  const by = cy - bh / 2;
  fillRound(ctx, bx, by, bw, bh, 5, '#3a2a45', '#5a3a70', 1);
  if (wary > 0) {
    const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, COLORS.gold);
    grad.addColorStop(0.65, '#ff9d3d');
    grad.addColorStop(1, COLORS.red);
    fillRound(ctx, bx, by, Math.max(4, (bw * wary) / 100), bh, 5, grad);
  }
  // tick at 55%
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(bx + bw * 0.55, by - 2, 1.5, bh + 4);
  drawText(ctx, recovery, 394, cy, { size: 10.5, weight: 800, color: wary > 0 ? COLORS.green : COLORS.muted, baseline: 'middle' });
  drawText(ctx, right, 720, cy, { size: 10.5, weight: 800, color: COLORS.bandEdge, align: 'right', baseline: 'middle' });
}

function drawFooter(ctx, state, view) {
  const meta = state.shotMeta;
  const y = LAYOUT.footer.y;
  const h = LAYOUT.footer.h;
  ctx.fillStyle = '#24152f';
  ctx.fillRect(0, y, LAYOUT.footer.w, h);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, y, LAYOUT.footer.w, 1.5);
  const crown = state.level.crownValue;
  const spent = state.player.spent;
  const waits = (state.player.tricks.wait || 0) * PRICES.wait;
  const tricks = Math.max(0, spent - waits);
  const payout = Math.max(0, crown - spent);
  let text;
  if (meta?.footer) text = meta.footer;
  else text = `CROWN $${crown.toLocaleString('en-US')} − TRICKS $${tricks} − WAITS $${waits} = PAYOUT $${payout.toLocaleString('en-US')}`;
  const cy = y + h / 2 + 1;
  const tw = textWidth(ctx, text, 13, 800, FONT.mono);
  const tx = 16 + Math.max(0, (704 - tw) / 2);
  // color the payout part green by splitting at '='
  const eq = text.lastIndexOf('=');
  if (eq > 0) {
    const left = text.slice(0, eq + 1);
    const right = text.slice(eq + 1);
    drawText(ctx, left, tx, cy, { size: 13, weight: 800, family: FONT.mono, color: COLORS.cream, baseline: 'middle' });
    drawText(ctx, right, tx + textWidth(ctx, left, 13, 800, FONT.mono), cy, { size: 13, weight: 800, family: FONT.mono, color: COLORS.green, baseline: 'middle' });
  } else {
    drawText(ctx, text, tx, cy, { size: 13, weight: 800, family: FONT.mono, color: COLORS.cream, baseline: 'middle' });
  }
  drawText(ctx, `PAR ${state.level.par}s`, 720, cy, { size: 10, weight: 800, color: COLORS.muted, align: 'right', baseline: 'middle' });
}

function drawControls(ctx) {
  const y = LAYOUT.controls.y;
  const h = LAYOUT.controls.h;
  ctx.fillStyle = '#120a19';
  ctx.fillRect(0, y, 1024, h);
  ctx.fillStyle = '#2d1b3b';
  ctx.fillRect(0, y, 1024, 1.5);
  const parts = [
    ['WASD/ARROWS', ' move'], [' · ', ''], ['CLICK', ' floor'], [' · ', ''], ['SHIFT', ' dash $15'], [' · ', ''], ['SPACE', ' wait $5'], [' · ', ''], ['Q', ' lure $20'], [' · ', ''], ['F', ' cart $35'], [' · ', ''], ['B', ' curtain $45'], [' · ', ''], ['P', ' pause'],
  ];
  const total = parts.reduce((sum, [t, d]) => sum + textWidth(ctx, t, 10, 800) + textWidth(ctx, d, 10, 600), 0);
  let x = Math.max(12, (1024 - total) / 2);
  const cy = y + h / 2 + 1;
  for (const [t, d] of parts) {
    if (d === '' && t === ' · ') {
      drawText(ctx, t, x, cy, { size: 10, weight: 600, color: COLORS.dim, baseline: 'middle' });
      x += textWidth(ctx, t, 10, 600);
    } else {
      drawText(ctx, t, x, cy, { size: 10, weight: 800, color: COLORS.gold, baseline: 'middle' });
      x += textWidth(ctx, t, 10, 800);
      drawText(ctx, d, x, cy, { size: 10, weight: 600, color: COLORS.creamDim, baseline: 'middle' });
      x += textWidth(ctx, d, 10, 600);
    }
  }
}

function drawRouteStrip(ctx, state, view) {
  const y = LAYOUT.route.y;
  const h = LAYOUT.route.h;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#21122c');
  g.addColorStop(1, '#150b1e');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, 1024, h);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, y, 1024, 2);
  const cy = y + h / 2 + 1;
  // route: START → CROWN → EXIT
  let x = 16;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 8, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.cream;
  ctx.fill();
  ctx.restore();
  drawText(ctx, 'START', x + 20, cy, { size: 11, weight: 800, color: COLORS.cream, baseline: 'middle' });
  x += 68;
  drawText(ctx, '→', x, cy, { size: 14, weight: 800, color: COLORS.muted, baseline: 'middle' });
  x += 22;
  drawCrownShape(ctx, x + 9, cy, 20, { glow: false, jewels: false });
  drawText(ctx, 'CROWN', x + 22, cy, { size: 11, weight: 800, color: COLORS.gold, baseline: 'middle' });
  x += 84;
  drawText(ctx, '→', x, cy, { size: 14, weight: 800, color: COLORS.muted, baseline: 'middle' });
  x += 22;
  fillRound(ctx, x, cy - 9, 22, 18, 5, COLORS.green, '#064d2a', 1.5);
  drawText(ctx, 'EXIT', x + 11, cy + 0.5, { size: 8, weight: 900, color: '#042e19', align: 'center', baseline: 'middle' });
  drawText(ctx, 'EXIT', x + 28, cy, { size: 11, weight: 800, color: COLORS.green, baseline: 'middle' });
  // middle
  const level = state.level;
  const mid = `PLAY ${level.playIndex} · ${level.play.toUpperCase()} · ACT ${level.actRoman} · ${level.actName.toUpperCase()}`;
  drawText(ctx, mid, 512, cy, { size: 10.5, weight: 800, color: COLORS.gold, align: 'center', baseline: 'middle' });
  // right
  const right = `LEVEL ${level.id} / ${COUNTS.levels} · PAR ${level.par} s · MEDALS 0 / 3`;
  drawText(ctx, right, 1008, cy, { size: 10, weight: 800, color: COLORS.creamDim, align: 'right', baseline: 'middle' });
}

export function drawHud(ctx, state, view) {
  drawHeader(ctx, state, view);
  drawHeadline(ctx, state, view);
  drawAudioPill(ctx, state, view);
  drawRail(ctx, state, view);
  drawWaryStrip(ctx, state, view);
  drawFooter(ctx, state, view);
  drawControls(ctx);
  drawRouteStrip(ctx, state, view);
}
