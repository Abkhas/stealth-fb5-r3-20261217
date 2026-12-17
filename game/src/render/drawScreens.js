// Title, how-to, almanac, pause and grade screens. Each function returns clickable hit regions.
import { COLORS, FONT, COUNTS, PRICES, LAYOUT } from '../config.js';
import { ACTS, PLAYS, playTitle, actInfo } from '../levels/levelCatalog.js';
import { getLevel } from '../levels/levelGenerator.js';
import { COVER_KINDS } from '../levels/coverKinds.js';
import { MEDALS } from '../systems/scoring.js';
import { BOT_PROOF } from '../data/botProof.js';
import { isUnlocked, levelRecord, totalMedalsInSave } from '../systems/save.js';
import {
  fillRound, drawText, drawPill, drawCrownShape, drawMedal, drawKeycap, drawMouseActor, drawLockIcon, drawStar, textWidth, roundRectPath,
} from './theme.js';

function button(ctx, hits, id, label, x, y, w, h, opts = {}) {
  const { fill = COLORS.gold, color = COLORS.ink, stroke = '#7a4a08', size = 14, weight = 900, sub = null, disabled = false, payload = null } = opts;
  fillRound(ctx, x + 1, y + 3, w, h, 10, 'rgba(4, 1, 8, 0.55)');
  fillRound(ctx, x, y, w, h, 10, disabled ? '#3a2a45' : fill, disabled ? '#5c476b' : stroke, 2);
  if (!disabled) fillRound(ctx, x + 4, y + 3, w - 8, Math.min(12, h * 0.28), 6, 'rgba(255,255,255,0.22)');
  drawText(ctx, label, x + w / 2, y + h / 2 + (sub ? -4 : 1), { size, weight, color: disabled ? COLORS.dim : color, align: 'center', baseline: 'middle' });
  if (sub) drawText(ctx, sub, x + w / 2, y + h / 2 + 12, { size: 8.5, weight: 700, color: disabled ? COLORS.dim : color, align: 'center', baseline: 'middle', alpha: 0.8 });
  if (!disabled) hits.push({ id, x, y, w, h, payload });
}

function drawCurtains(ctx) {
  // side drapes
  for (const side of [0, 1]) {
    ctx.save();
    if (side === 1) {
      ctx.translate(1024, 0);
      ctx.scale(-1, 1);
    }
    const g = ctx.createLinearGradient(0, 0, 150, 0);
    g.addColorStop(0, '#3a0e1c');
    g.addColorStop(0.35, '#731c33');
    g.addColorStop(0.7, '#4a1224');
    g.addColorStop(1, '#2a0a15');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(150, 0);
    ctx.quadraticCurveTo(118, 220, 86, 430);
    ctx.quadraticCurveTo(64, 560, 34, 640);
    ctx.lineTo(0, 640);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 200, 120, 0.22)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 26, 0);
      ctx.quadraticCurveTo(i * 21, 260, i * 12, 640);
      ctx.stroke();
    }
    ctx.restore();
  }
  // valance
  const vg = ctx.createLinearGradient(0, 0, 0, 64);
  vg.addColorStop(0, '#5a1528');
  vg.addColorStop(1, '#2a0a15');
  ctx.fillStyle = vg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(1024, 0);
  ctx.lineTo(1024, 42);
  for (let i = 8; i >= 0; i--) {
    const x = (i + 0.5) * (1024 / 9);
    ctx.quadraticCurveTo(x, 86, i * (1024 / 9), 42);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 43);
  for (let i = 0; i < 9; i++) {
    const x = (i + 0.5) * (1024 / 9);
    ctx.quadraticCurveTo(x, 86, (i + 1) * (1024 / 9), 42);
  }
  ctx.stroke();
}

export function drawTitle(ctx, view) {
  const hits = [];
  const bg = ctx.createLinearGradient(0, 0, 0, 640);
  bg.addColorStop(0, '#24112e');
  bg.addColorStop(0.55, '#180c22');
  bg.addColorStop(1, '#0d0714');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);
  // spotlight beams
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [ox, ang, col] of [[512, -0.28, 'rgba(255, 214, 120, 0.10)'], [512, 0.28, 'rgba(120, 210, 255, 0.08)']]) {
    ctx.save();
    ctx.translate(ox, -20);
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, 0, 560);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.lineTo(150, 560);
    ctx.lineTo(-150, 560);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  drawCurtains(ctx);
  // stage floor strip
  const fg = ctx.createLinearGradient(0, 560, 0, 640);
  fg.addColorStop(0, 'rgba(123, 63, 71, 0)');
  fg.addColorStop(0.5, 'rgba(123, 63, 71, 0.55)');
  fg.addColorStop(1, '#5d2c35');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 540, 1024, 100);
  // crown emblem
  ctx.save();
  ctx.shadowColor = COLORS.gold;
  ctx.shadowBlur = 36;
  drawCrownShape(ctx, 512, 132, 112, { glow: true });
  ctx.restore();
  drawText(ctx, 'THE THIRD BELL', 512, 246, { size: 68, weight: 900, family: FONT.display, color: COLORS.cream, align: 'center', baseline: 'middle', shadow: { color: 'rgba(0,0,0,0.7)', x: 2, y: 4 } });
  drawText(ctx, 'A BACKSTAGE STEALTH HEIST AT THE GRAND ORPHEUM', 512, 294, { size: 13, weight: 800, color: COLORS.gold, align: 'center', baseline: 'middle', letterSpacing: 2.4 });
  drawText(ctx, 'You are the mouse actor. Steal the prop crown, read the curtain shadow,', 512, 330, { size: 13, weight: 600, color: COLORS.creamDim, align: 'center', baseline: 'middle' });
  drawText(ctx, 'and bow out before the third bell catches you in the spotlight.', 512, 350, { size: 13, weight: 600, color: COLORS.creamDim, align: 'center', baseline: 'middle' });
  // feature chips
  const chips = [
    '384 LEVELS · 48 PLAYS × 8 ACTS',
    '1,152 MEDALS · 20 COVER KINDS',
    '4 STAGEHANDS · FORECAST CLOCK',
  ];
  const cw = 230;
  const gap = 14;
  const totalW = chips.length * cw + (chips.length - 1) * gap;
  chips.forEach((c, i) => {
    const x = (1024 - totalW) / 2 + i * (cw + gap);
    fillRound(ctx, x, 382, cw, 28, 14, 'rgba(42, 22, 54, 0.85)', COLORS.panelEdge, 1.4);
    drawText(ctx, c, x + cw / 2, 396.5, { size: 9.5, weight: 800, color: COLORS.cream, align: 'center', baseline: 'middle' });
  });
  const save = view.save;
  const nextLevel = Math.min(COUNTS.levels, save?.unlocked || 1);
  const earned = save ? totalMedalsInSave(save) : 0;
  button(ctx, hits, 'play', `PLAY · LEVEL ${nextLevel}`, 362, 430, 300, 56, { size: 20, sub: earned > 0 ? `${earned} / 1,152 medals earned` : 'start the season' });
  button(ctx, hits, 'howto', 'HOW TO PLAY', 284, 502, 144, 40, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 11.5 });
  button(ctx, hits, 'almanac', 'ALMANAC · 384', 440, 502, 144, 40, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 11.5 });
  button(ctx, hits, 'reset', 'RESET SAVE', 596, 502, 144, 40, { fill: '#2a1636', color: COLORS.creamDim, stroke: COLORS.panelEdge, size: 11.5 });
  // decorative mouse
  drawMouseActor(ctx, 822, 556, { radius: 20, hidden: false, facing: -0.4, hasCrown: false });
  drawMouseActor(ctx, 202, 556, { radius: 16, hidden: true, facing: 0.5, hasCrown: false });
  drawText(ctx, `BOT PROOF · ${BOT_PROOF.botSolved} / ${BOT_PROOF.levels} UNSEEN · WORST PEAK ${BOT_PROOF.worstPeakSeen.toFixed(1)}% · LOCAL SAVE`, 512, 620, { size: 9, weight: 700, color: COLORS.dim, align: 'center', baseline: 'middle', letterSpacing: 1 });
  return hits;
}

export function drawHowTo(ctx, view) {
  const hits = [];
  const bg = ctx.createLinearGradient(0, 0, 0, 640);
  bg.addColorStop(0, '#24112e');
  bg.addColorStop(1, '#0d0714');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);
  drawText(ctx, 'HOW TO PLAY', 40, 36, { size: 26, weight: 900, family: FONT.display, color: COLORS.cream, baseline: 'middle' });
  drawText(ctx, 'THE THIRD BELL · stagehand rules', 984, 36, { size: 11, weight: 700, color: COLORS.gold, align: 'right', baseline: 'middle' });
  fillRound(ctx, 28, 62, 968, 500, 12, 'rgba(26, 15, 36, 0.92)', COLORS.panelEdge, 1.8);
  // left steps
  const steps = [
    ['1', 'Read the shadow clock', 'The blue band hides you. The dashed ghost shows where the band moves next. The headline pill counts it down.'],
    ['2', 'Steal the glowing crown', 'Walk over the crown. Guards see you in their red cones unless a cover block breaks line of sight.'],
    ['3', 'Mind the wary meter', '55% awareness is a near miss. 100% wary or 100% awareness gets you caught. Break sight to cool down.'],
    ['4', 'Reach the green EXIT', 'Once you carry the crown, the EXIT unlocks. Cross it to finish the act and bank your payout.'],
  ];
  steps.forEach(([num, title, body], i) => {
    const y = 84 + i * 94;
    ctx.save();
    ctx.beginPath();
    ctx.arc(64, y + 22, 17, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    ctx.restore();
    drawText(ctx, num, 64, y + 23, { size: 17, weight: 900, color: COLORS.ink, align: 'center', baseline: 'middle' });
    drawText(ctx, title, 94, y + 12, { size: 15, weight: 800, color: COLORS.cream, baseline: 'middle' });
    // wrap body at ~48 chars
    const words = body.split(' ');
    let line = '';
    let ly = y + 32;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (textWidth(ctx, test, 11, 600) > 430) {
        drawText(ctx, line, 94, ly, { size: 11, weight: 600, color: COLORS.creamDim, baseline: 'middle' });
        line = w;
        ly += 16;
      } else line = test;
    }
    if (line) drawText(ctx, line, 94, ly, { size: 11, weight: 600, color: COLORS.creamDim, baseline: 'middle' });
  });
  // legend swatches
  const lx = 560;
  const ly = 86;
  drawText(ctx, 'LEGEND', lx, ly, { size: 11, weight: 800, color: COLORS.gold, baseline: 'middle' });
  const legend = [
    ['band', 'Curtain shadow — hidden'],
    ['ghost', 'Next shadow band (forecast)'],
    ['cone', 'Stagehand cone — seen unless covered'],
    ['crown', 'Prop crown + dollar tag'],
    ['exit', 'Green EXIT — carry crown to leave'],
  ];
  legend.forEach(([kind, label], i) => {
    const y = ly + 24 + i * 30;
    if (kind === 'band') fillRound(ctx, lx, y - 10, 34, 20, 5, '#2b28a8', COLORS.bandEdge, 2);
    else if (kind === 'ghost') {
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = COLORS.ghost;
      ctx.fillStyle = 'rgba(156,234,255,0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(lx, y - 10, 34, 20);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (kind === 'cone') {
      ctx.save();
      ctx.fillStyle = 'rgba(225,35,54,0.88)';
      ctx.beginPath();
      ctx.moveTo(lx + 4, y);
      ctx.lineTo(lx + 34, y - 11);
      ctx.lineTo(lx + 34, y + 11);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (kind === 'crown') drawCrownShape(ctx, lx + 17, y, 26, { glow: false, jewels: false });
    else {
      fillRound(ctx, lx + 2, y - 10, 30, 20, 5, COLORS.green, '#064d2a', 1.5);
      drawText(ctx, 'EXIT', lx + 17, y + 0.5, { size: 7, weight: 900, color: '#042e19', align: 'center', baseline: 'middle' });
    }
    drawText(ctx, label, lx + 44, y, { size: 10.5, weight: 700, color: COLORS.creamDim, baseline: 'middle' });
  });
  // prices
  const px = 560;
  const py = 262;
  drawText(ctx, 'PRICED MOVES', px, py, { size: 11, weight: 800, color: COLORS.gold, baseline: 'middle' });
  const moves = [
    ['WAIT', 'SPACE', PRICES.wait, 'fast-forward 1.2 s'],
    ['DASH', 'SHIFT', PRICES.dash, 'short burst, 0.18 s'],
    ['PENNY LURE', 'Q', PRICES.lure, 'distract nearest guard 2.2 s'],
    ['PROP CART', 'F', PRICES.cart, 'guard range −35% for 5 s'],
    ['CURTAIN LINE', 'B', PRICES.curtain, 'advance band to next position'],
  ];
  moves.forEach(([name, key, price, desc], i) => {
    const y = py + 24 + i * 30;
    fillRound(ctx, px, y - 12, 404, 25, 6, i % 2 ? '#24152f' : '#2b1a38', '#3d2650', 1);
    drawText(ctx, name, px + 8, y + 0.5, { size: 10.5, weight: 800, color: COLORS.cream, baseline: 'middle' });
    const kw = drawKeycap(ctx, key, px + 108, y - 8, { size: 8, height: 16 });
    drawText(ctx, desc, px + 108 + kw + 8, y + 0.5, { size: 10, weight: 600, color: COLORS.creamDim, baseline: 'middle' });
    drawText(ctx, `$${price}`, px + 396, y + 0.5, { size: 11, weight: 900, color: COLORS.gold, align: 'right', baseline: 'middle' });
  });
  // medals
  const my = 440;
  drawText(ctx, 'MEDALS · 3 PER LEVEL · 1,152 TOTAL', px, my, { size: 11, weight: 800, color: COLORS.gold, baseline: 'middle' });
  const shortBlurbs = ['Never seen: peak 0%', 'Finish at or under par', 'Spend ≤ 30% of crown'];
  MEDALS.forEach((m, i) => {
    const x = px + 22 + i * 136;
    drawMedal(ctx, x, my + 30, 13, true, i === 0 ? COLORS.gold : i === 1 ? COLORS.teal : COLORS.green);
    drawText(ctx, m.name, x + 22, my + 24, { size: 11, weight: 800, color: COLORS.cream, baseline: 'middle' });
    drawText(ctx, shortBlurbs[i], x + 22, my + 38, { size: 8.5, weight: 600, color: COLORS.creamDim, baseline: 'middle' });
  });
  button(ctx, hits, 'back', 'BACK TO THE HOUSE', 412, 578, 200, 40, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 12 });
  return hits;
}

export function drawAlmanac(ctx, view) {
  const hits = [];
  const save = view.save;
  const page = view.almanacPage || 0;
  const selected = view.selectedLevel || 12;
  const pages = Math.ceil(COUNTS.plays / 8);
  const bg = ctx.createLinearGradient(0, 0, 0, 640);
  bg.addColorStop(0, '#21122c');
  bg.addColorStop(1, '#0d0714');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);
  // header
  ctx.fillStyle = '#1c0f26';
  ctx.fillRect(0, 0, 1024, 44);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, 42, 1024, 2);
  drawCrownShape(ctx, 30, 22, 24, { glow: false, jewels: false });
  drawText(ctx, 'ALMANAC', 52, 22, { size: 21, weight: 800, family: FONT.display, color: COLORS.cream, baseline: 'middle' });
  drawText(ctx, '48 PLAYS × 8 ACTS = 384 LEVELS', 190, 23, { size: 10, weight: 700, color: COLORS.gold, baseline: 'middle', letterSpacing: 1 });
  const earned = save ? totalMedalsInSave(save) : 0;
  drawText(ctx, `MEDALS ${earned} / ${COUNTS.medals.toLocaleString('en-US')}`, 1004, 15, { size: 10.5, weight: 800, color: COLORS.cream, align: 'right', baseline: 'middle' });
  drawText(ctx, `UNLOCKED ${save ? save.unlocked : 1} / ${COUNTS.levels}`, 1004, 31, { size: 9.5, weight: 700, color: COLORS.gold, align: 'right', baseline: 'middle' });
  // grid 8 plays x 8 acts
  const gx = 20;
  const gy = 66;
  const cw = 98;
  const ch = 60;
  const gap = 5;
  for (let row = 0; row < 8; row++) {
    const play = page * 8 + row + 1;
    for (let a = 0; a < 8; a++) {
      const act = a + 1;
      const id = (play - 1) * 8 + act;
      const x = gx + a * (cw + gap);
      const y = gy + row * (ch + gap);
      const unlocked = isUnlocked(save, id);
      const rec = levelRecord(save, id);
      const isSel = id === selected;
      const fill = isSel ? '#4a2a5c' : unlocked ? (rec ? '#2f2340' : '#2a1a38') : '#170e21';
      fillRound(ctx, x, y, cw, ch, 6, fill, isSel ? COLORS.gold : rec ? '#7b6a2a' : unlocked ? '#4d2f60' : '#2a1b36', isSel ? 2.5 : 1.2);
      drawText(ctx, `L${id}`, x + 7, y + 13, { size: 11, weight: 900, color: isSel ? COLORS.gold : unlocked ? COLORS.cream : COLORS.dim, baseline: 'middle' });
      drawText(ctx, `A${act} · ${actInfo(act).roman}`, x + 7, y + 28, { size: 8, weight: 700, color: unlocked ? COLORS.muted : COLORS.dim, baseline: 'middle' });
      if (!unlocked) {
        drawLockIcon(ctx, x + cw - 16, y + 20, 13, '#5a4668');
      } else if (rec) {
        drawText(ctx, rec.grade, x + cw - 9, y + 15, { size: 13, weight: 900, color: rec.grade === 'S' ? COLORS.gold : COLORS.cream, align: 'right', baseline: 'middle' });
        for (let m = 0; m < 3; m++) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(x + cw - 28 + m * 9, y + 44, 3.3, 0, Math.PI * 2);
          ctx.fillStyle = rec.medals[m] ? COLORS.gold : '#4a3858';
          ctx.fill();
          ctx.restore();
        }
      } else {
        drawText(ctx, 'NEW', x + cw - 8, y + 15, { size: 8, weight: 900, color: COLORS.green, align: 'right', baseline: 'middle' });
      }
      // cover kind dots (up to 3)
      const lvl = getLevel(id);
      lvl.coverKindIds.slice(0, 3).forEach((k, ki) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x + 9 + ki * 8, y + 50, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = COVER_KINDS[k].color || '#b99b74';
        ctx.fill();
        ctx.restore();
      });
      hits.push({ id: 'cell', x, y, w: cw, h: ch, payload: id });
    }
  }
  // sidebar
  const sx = 844;
  const sy = 66;
  const sw = 160;
  const sh = 542;
  fillRound(ctx, sx, sy, sw, sh, 10, 'rgba(26, 15, 36, 0.95)', COLORS.panelEdge, 1.8);
  drawText(ctx, `PAGE ${page + 1} / ${pages}`, sx + sw / 2, sy + 18, { size: 10, weight: 800, color: COLORS.gold, align: 'center', baseline: 'middle' });
  button(ctx, hits, 'prevPage', '◀ PREV', sx + 10, sy + 30, 68, 26, { fill: '#2d1b3b', color: COLORS.cream, stroke: COLORS.panelEdge, size: 9, disabled: page <= 0 });
  button(ctx, hits, 'nextPage', 'NEXT ▶', sx + 82, sy + 30, 68, 26, { fill: '#2d1b3b', color: COLORS.cream, stroke: COLORS.panelEdge, size: 9, disabled: page >= pages - 1 });
  const lvl = getLevel(selected);
  const unlocked = isUnlocked(save, selected);
  const rec = levelRecord(save, selected);
  drawText(ctx, `LEVEL ${selected}`, sx + 12, sy + 82, { size: 18, weight: 900, family: FONT.display, color: COLORS.cream, baseline: 'middle' });
  drawText(ctx, `PLAY ${lvl.playIndex}`, sx + 12, sy + 102, { size: 9.5, weight: 800, color: COLORS.gold, baseline: 'middle' });
  // wrap play name
  const pn = lvl.play;
  let pnLine = '';
  let pny = sy + 118;
  for (const w of pn.split(' ')) {
    const test = pnLine ? `${pnLine} ${w}` : w;
    if (textWidth(ctx, test, 11, 700) > sw - 24) {
      drawText(ctx, pnLine, sx + 12, pny, { size: 11, weight: 700, color: COLORS.cream, baseline: 'middle' });
      pnLine = w;
      pny += 14;
    } else pnLine = test;
  }
  if (pnLine) drawText(ctx, pnLine, sx + 12, pny, { size: 11, weight: 700, color: COLORS.cream, baseline: 'middle' });
  drawText(ctx, `ACT ${lvl.actRoman} · ${lvl.actName}`, sx + 12, pny + 18, { size: 9.5, weight: 700, color: COLORS.creamDim, baseline: 'middle' });
  drawText(ctx, `CROWN $${lvl.crownValue.toLocaleString('en-US')}`, sx + 12, pny + 38, { size: 10.5, weight: 800, color: COLORS.gold, baseline: 'middle' });
  drawText(ctx, `PAR ${lvl.par} s · BUDGET $${lvl.budget}`, sx + 12, pny + 54, { size: 9.5, weight: 700, color: COLORS.creamDim, baseline: 'middle' });
  drawText(ctx, `TEMPLATE · ${lvl.template}`, sx + 12, pny + 72, { size: 8.5, weight: 700, color: COLORS.muted, baseline: 'middle' });
  // medals
  const my = pny + 98;
  drawText(ctx, 'MEDALS', sx + 12, my, { size: 9.5, weight: 800, color: COLORS.gold, baseline: 'middle' });
  MEDALS.forEach((m, i) => {
    const got = rec?.medals?.[i];
    drawMedal(ctx, sx + 26 + i * 42, my + 26, 11, !!got, i === 0 ? COLORS.gold : i === 1 ? COLORS.teal : COLORS.green);
    drawText(ctx, m.name, sx + 26 + i * 42, my + 48, { size: 8, weight: 700, color: got ? COLORS.cream : COLORS.dim, align: 'center', baseline: 'middle' });
  });
  // cover kinds
  const cy2 = my + 74;
  drawText(ctx, `COVER KINDS · ${lvl.coverKindIds.length} HERE`, sx + 12, cy2, { size: 8.5, weight: 800, color: COLORS.gold, baseline: 'middle' });
  lvl.coverKindIds.slice(0, 5).forEach((k, i) => {
    const ky = cy2 + 16 + i * 15;
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx + 18, ky, 4, 0, Math.PI * 2);
    ctx.fillStyle = COVER_KINDS[k].color || '#b99b74';
    ctx.fill();
    ctx.restore();
    drawText(ctx, COVER_KINDS[k].name, sx + 28, ky, { size: 8.5, weight: 600, color: COLORS.creamDim, baseline: 'middle' });
  });
  drawText(ctx, `BOT PROOF · ${BOT_PROOF.botSolved}/${BOT_PROOF.levels} UNSEEN · PEAK ${BOT_PROOF.worstPeakSeen.toFixed(1)}%`, sx + 12, sy + sh - 128, { size: 8, weight: 700, color: COLORS.teal, baseline: 'middle' });
  drawText(ctx, `SEASON COVER KINDS · ${COUNTS.coverKinds}`, sx + 12, sy + sh - 112, { size: 8.5, weight: 700, color: COLORS.muted, baseline: 'middle' });
  button(ctx, hits, 'playSelected', unlocked ? 'PLAY LEVEL' : 'LOCKED', sx + 12, sy + sh - 96, sw - 24, 38, { size: 12, disabled: !unlocked, payload: selected });
  button(ctx, hits, 'back', 'BACK', sx + 12, sy + sh - 50, sw - 24, 34, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 11 });
  return hits;
}

export function drawPause(ctx, view) {
  const hits = [];
  ctx.fillStyle = 'rgba(8, 3, 14, 0.72)';
  ctx.fillRect(0, 0, 1024, 640);
  const x = 312;
  const y = 150;
  const w = 400;
  const h = 340;
  fillRound(ctx, x + 2, y + 4, w, h, 14, 'rgba(0,0,0,0.5)');
  fillRound(ctx, x, y, w, h, 14, '#24152f', COLORS.panelEdge, 2.5);
  drawText(ctx, 'PAUSED', x + w / 2, y + 42, { size: 30, weight: 900, family: FONT.display, color: COLORS.cream, align: 'center', baseline: 'middle' });
  drawText(ctx, `LEVEL ${view.state.level.id} · ${view.state.level.play} · ACT ${view.state.level.actRoman}`, x + w / 2, y + 72, { size: 10.5, weight: 700, color: COLORS.gold, align: 'center', baseline: 'middle' });
  button(ctx, hits, 'resume', 'RESUME', x + 50, y + 98, w - 100, 44, { size: 15 });
  button(ctx, hits, 'retry', 'RETRY LEVEL', x + 50, y + 152, w - 100, 40, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 12 });
  button(ctx, hits, 'almanac', 'ALMANAC', x + 50, y + 202, w - 100, 40, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 12 });
  button(ctx, hits, 'title', 'QUIT TO TITLE', x + 50, y + 252, w - 100, 40, { fill: '#2a1636', color: COLORS.creamDim, stroke: COLORS.panelEdge, size: 12 });
  drawText(ctx, 'P or ESC to resume · progress saves automatically', x + w / 2, y + h - 18, { size: 9, weight: 600, color: COLORS.muted, align: 'center', baseline: 'middle' });
  return hits;
}

export function drawGradeOverlay(ctx, view) {
  const hits = [];
  const state = view.state;
  const result = view.result || state.result;
  const level = state.level;
  const won = state.status === 'won';
  ctx.fillStyle = 'rgba(8, 3, 14, 0.76)';
  ctx.fillRect(0, 0, 1024, 640);
  const x = 182;
  const y = 66;
  const w = 660;
  const h = 508;
  fillRound(ctx, x + 2, y + 5, w, h, 16, 'rgba(0,0,0,0.55)');
  fillRound(ctx, x, y, w, h, 16, '#24152f', won ? COLORS.gold : COLORS.red, 2.5);
  // top ribbon
  fillRound(ctx, x, y, w, 54, 16, won ? '#3a2a10' : '#3a121c', null);
  ctx.fillStyle = won ? COLORS.gold : COLORS.red;
  ctx.fillRect(x, y + 38, w, 4);
  drawText(ctx, won ? 'CURTAIN CALL · CROWN BANKED' : 'CAUGHT · THE CURTAIN FELL', x + 24, y + 25, { size: 20, weight: 900, family: FONT.display, color: won ? COLORS.gold : COLORS.red, baseline: 'middle' });
  drawText(ctx, `LEVEL ${level.id} · ${level.play.toUpperCase()} · ACT ${level.actRoman}`, x + w - 24, y + 25, { size: 9.5, weight: 700, color: COLORS.creamDim, align: 'right', baseline: 'middle' });
  if (!won) {
    const caughtBy = state.caughtBy || 'a stagehand';
    drawText(ctx, `The house lights caught you. ${caughtBy} raised the alarm before you reached the EXIT.`, x + w / 2, y + 96, { size: 12.5, weight: 700, color: COLORS.cream, align: 'center', baseline: 'middle' });
    drawText(ctx, `Peak seen ${result.peakSeen.toFixed(1)}% · Wary ${Math.round(result.wary ?? state.det.wary)}% · Near misses ${result.nearMisses ?? state.det.nearMisses}`, x + w / 2, y + 122, { size: 11, weight: 600, color: COLORS.creamDim, align: 'center', baseline: 'middle' });
    button(ctx, hits, 'retry', 'RETRY LEVEL', x + 150, y + 380, 170, 46, { size: 14 });
    button(ctx, hits, 'almanac', 'ALMANAC', x + 340, y + 380, 170, 46, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 14 });
    return hits;
  }
  // grade letter
  const gx = x + 92;
  const gy = y + 132;
  ctx.save();
  ctx.beginPath();
  ctx.arc(gx, gy, 52, 0, Math.PI * 2);
  const gg = ctx.createRadialGradient(gx - 14, gy - 16, 6, gx, gy, 56);
  gg.addColorStop(0, '#fff3b0');
  gg.addColorStop(0.55, COLORS.gold);
  gg.addColorStop(1, '#c07a10');
  ctx.fillStyle = gg;
  ctx.fill();
  ctx.strokeStyle = '#7a4a08';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  drawText(ctx, result.grade, gx, gy + 4, { size: 64, weight: 900, family: FONT.display, color: '#3a2204', align: 'center', baseline: 'middle' });
  drawText(ctx, 'GRADE', gx, gy + 68, { size: 10, weight: 800, color: COLORS.gold, align: 'center', baseline: 'middle', letterSpacing: 1.5 });
  // medal ledger
  const mx = x + 190;
  const my = y + 88;
  drawText(ctx, 'MEDAL LEDGER', mx, my, { size: 11, weight: 800, color: COLORS.gold, baseline: 'middle' });
  MEDALS.forEach((m, i) => {
    const rowY = my + 26 + i * 42;
    const got = result.medals[i];
    fillRound(ctx, mx, rowY, 446, 36, 8, got ? '#2f3a2a' : '#2b1a38', got ? '#5d8a4a' : '#3d2650', 1.4);
    drawMedal(ctx, mx + 22, rowY + 18, 11, got, i === 0 ? COLORS.gold : i === 1 ? COLORS.teal : COLORS.green);
    drawText(ctx, m.name.toUpperCase(), mx + 44, rowY + 13, { size: 11, weight: 900, color: got ? COLORS.cream : COLORS.muted, baseline: 'middle' });
    drawText(ctx, m.blurb, mx + 44, rowY + 27, { size: 8.5, weight: 600, color: got ? COLORS.creamDim : COLORS.dim, baseline: 'middle' });
    drawText(ctx, got ? 'EARNED' : 'MISSED', mx + 434, rowY + 18, { size: 10, weight: 900, color: got ? COLORS.green : COLORS.red, align: 'right', baseline: 'middle' });
  });
  // ledger lines
  const ly = y + 248;
  drawText(ctx, 'RUN LEDGER', x + 28, ly, { size: 11, weight: 800, color: COLORS.gold, baseline: 'middle' });
  const rows = [
    ['TIME', `${result.time.toFixed(1)} s`, `par ${level.par} s`, result.swift],
    ['PEAK SEEN', `${result.peakSeen.toFixed(1)}%`, 'Ghost needs 0%', result.ghost],
    ['SPENT', `$${result.spent}`, `budget $${level.budget}`, result.profit],
    ['NEAR MISSES', `${result.nearMisses ?? 0}`, `wary ${Math.round(result.wary ?? 0)}%`, null],
  ];
  rows.forEach(([label, val, note, ok], i) => {
    const ry = ly + 24 + i * 26;
    fillRound(ctx, x + 24, ry - 11, 300, 22, 5, i % 2 ? '#2b1a38' : '#2f1d3d', '#3d2650', 1);
    drawText(ctx, label, x + 34, ry, { size: 9.5, weight: 800, color: COLORS.muted, baseline: 'middle' });
    drawText(ctx, val, x + 160, ry, { size: 11, weight: 900, color: ok === false ? COLORS.red : COLORS.cream, baseline: 'middle' });
    drawText(ctx, note, x + 314, ry, { size: 8.5, weight: 600, color: COLORS.dim, align: 'right', baseline: 'middle' });
  });
  // payout arithmetic panel
  const px = x + 348;
  const py = ly + 8;
  fillRound(ctx, px, py, 286, 112, 10, '#1a0f24', COLORS.panelEdge, 1.5);
  drawText(ctx, 'PAYOUT ARITHMETIC', px + 12, py + 16, { size: 10, weight: 800, color: COLORS.gold, baseline: 'middle' });
  const waits = (state.player.tricks.wait || 0) * PRICES.wait;
  const tricks = Math.max(0, result.spent - waits);
  drawText(ctx, `CROWN   $${level.crownValue.toLocaleString('en-US')}`, px + 12, py + 38, { size: 11, weight: 700, family: FONT.mono, color: COLORS.cream, baseline: 'middle' });
  drawText(ctx, `− TRICKS $${tricks}`, px + 12, py + 55, { size: 11, weight: 700, family: FONT.mono, color: COLORS.creamDim, baseline: 'middle' });
  drawText(ctx, `− WAITS  $${waits}`, px + 12, py + 72, { size: 11, weight: 700, family: FONT.mono, color: COLORS.creamDim, baseline: 'middle' });
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(px + 12, py + 83, 262, 1.5);
  drawText(ctx, `= PAYOUT $${result.payout.toLocaleString('en-US')}`, px + 12, py + 98, { size: 13.5, weight: 900, family: FONT.mono, color: COLORS.green, baseline: 'middle' });
  // buttons
  const hasNext = level.id < COUNTS.levels;
  button(ctx, hits, 'next', hasNext ? 'NEXT LEVEL ▶' : 'SEASON COMPLETE', x + 28, y + h - 62, 196, 44, { size: 13, disabled: !hasNext, payload: Math.min(COUNTS.levels, level.id + 1) });
  button(ctx, hits, 'retry', 'RETRY', x + 236, y + h - 62, 130, 44, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 12 });
  button(ctx, hits, 'almanac', 'ALMANAC', x + 378, y + h - 62, 130, 44, { fill: COLORS.cream, color: COLORS.ink, stroke: '#c9ad88', size: 12 });
  button(ctx, hits, 'title', 'TITLE', x + 520, y + h - 62, 112, 44, { fill: '#2a1636', color: COLORS.creamDim, stroke: COLORS.panelEdge, size: 12 });
  return hits;
}
