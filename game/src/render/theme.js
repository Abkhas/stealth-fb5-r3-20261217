// Canvas drawing helpers shared by the world, HUD and screen renderers.
import { COLORS, FONT } from '../config.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 1) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function setFont(ctx, size, weight = 600, family = FONT.ui) {
  ctx.font = `${weight} ${size}px ${family}`;
}

export function drawText(ctx, text, x, y, opts = {}) {
  const { size = 12, weight = 600, family = FONT.ui, color = COLORS.cream, align = 'left', baseline = 'alphabetic', alpha = 1, shadow = null, letterSpacing = null } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, size, weight, family);
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (letterSpacing != null && 'letterSpacing' in ctx) ctx.letterSpacing = `${letterSpacing}px`;
  if (shadow) {
    ctx.fillStyle = shadow.color || 'rgba(0,0,0,0.55)';
    ctx.fillText(text, x + (shadow.x ?? 1), y + (shadow.y ?? 2));
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function textWidth(ctx, text, size = 12, weight = 600, family = FONT.ui) {
  ctx.save();
  setFont(ctx, size, weight, family);
  const w = ctx.measureText(text).width;
  ctx.restore();
  return w;
}

export function drawPill(ctx, text, x, y, opts = {}) {
  const {
    size = 11,
    weight = 700,
    family = FONT.ui,
    padX = 9,
    height = 22,
    fill = COLORS.cream,
    color = COLORS.ink,
    stroke = null,
    radius = height / 2,
    align = 'left',
    icon = null,
    iconGap = 6,
    alpha = 1,
    shadow = true,
  } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  const tw = textWidth(ctx, text, size, weight, family);
  const iconW = icon ? 13 + iconGap : 0;
  const w = opts.width ?? tw + padX * 2 + iconW;
  let bx = x;
  if (align === 'center') bx = x - w / 2;
  else if (align === 'right') bx = x - w;
  if (shadow) {
    fillRound(ctx, bx + 1, y + 2, w, height, radius, 'rgba(6, 2, 12, 0.45)');
  }
  fillRound(ctx, bx, y, w, height, radius, fill, stroke, 1.2);
  let tx = bx + padX;
  if (icon) {
    icon(ctx, bx + padX + 5, y + height / 2);
    tx += iconW;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, tx, y + height / 2 + 0.5);
  ctx.restore();
  return { x: bx, y, w, h: height };
}

export function drawKeycap(ctx, label, x, y, opts = {}) {
  const { size = 9, height = 18, fill = '#f5e6c8', color = COLORS.ink, padX = 6, stroke = '#b99b74' } = opts;
  const tw = textWidth(ctx, label, size, 800);
  const w = Math.max(height, tw + padX * 2);
  fillRound(ctx, x, y + 1.5, w, height, 4, 'rgba(0,0,0,0.35)');
  fillRound(ctx, x, y, w, height, 4, fill, stroke, 1);
  ctx.save();
  ctx.font = `800 ${size}px ${FONT.ui}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + height / 2 + 0.5);
  ctx.restore();
  return w;
}

export function drawCrownShape(ctx, cx, cy, size, opts = {}) {
  const { fill = COLORS.gold, stroke = COLORS.goldDeep, jewels = true, glow = false } = opts;
  const w = size;
  const h = size * 0.78;
  ctx.save();
  if (glow) {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 1.15);
    g.addColorStop(0, 'rgba(255, 214, 102, 0.55)');
    g.addColorStop(0.55, 'rgba(255, 200, 61, 0.22)');
    g.addColorStop(1, 'rgba(255, 200, 61, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 1.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(-w * 0.44, h * 0.34);
  ctx.lineTo(-w * 0.5, -h * 0.28);
  ctx.lineTo(-w * 0.24, -h * 0.02);
  ctx.lineTo(0, -h * 0.48);
  ctx.lineTo(w * 0.24, -h * 0.02);
  ctx.lineTo(w * 0.5, -h * 0.28);
  ctx.lineTo(w * 0.44, h * 0.34);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.4);
  grad.addColorStop(0, '#fff0a8');
  grad.addColorStop(0.45, fill);
  grad.addColorStop(1, '#d98a12');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(2, size * 0.045);
  ctx.stroke();
  // base band
  fillRoundLocal(ctx, -w * 0.46, h * 0.24, w * 0.92, h * 0.22, h * 0.07, '#e09a1c', stroke, 2);
  if (jewels) {
    const colors = ['#e3273d', '#3ce27d', '#63ddff', '#e3273d'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(-w * 0.26 + i * w * 0.26, h * 0.35, Math.max(2.2, size * 0.055), 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [px, py] of [[-w * 0.5, -h * 0.28], [0, -h * 0.48], [w * 0.5, -h * 0.28]]) {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.5, size * 0.07), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function fillRoundLocal(ctx, x, y, w, h, r, fill, stroke, lw) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function drawMedal(ctx, cx, cy, r, earned, color = COLORS.gold, label = '') {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = earned ? color : '#3a2a45';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = earned ? '#fff1b8' : '#5c476b';
  ctx.stroke();
  if (earned) {
    ctx.beginPath();
    ctx.arc(cx - r * 0.28, cy - r * 0.3, r * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
  }
  ctx.restore();
  if (label) {
    drawText(ctx, label, cx, cy + r + 12, { size: 9, weight: 800, color: earned ? COLORS.cream : COLORS.dim, align: 'center' });
  }
}

export function drawSpeakerIcon(ctx, cx, cy, color = COLORS.gold) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy - 2.5);
  ctx.lineTo(cx - 3, cy - 2.5);
  ctx.lineTo(cx + 1, cy - 6);
  ctx.lineTo(cx + 1, cy + 6);
  ctx.lineTo(cx - 3, cy + 2.5);
  ctx.lineTo(cx - 6, cy + 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx + 1.5, cy, 4, -0.9, 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 1.5, cy, 7, -0.8, 0.8);
  ctx.stroke();
  ctx.restore();
}

export function drawLockIcon(ctx, cx, cy, size, color = COLORS.dim) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy - size * 0.18, size * 0.3, Math.PI, 0);
  ctx.stroke();
  fillRound(ctx, cx - size * 0.42, cy - size * 0.1, size * 0.84, size * 0.62, 3, color);
  ctx.restore();
}

export function drawMouseActor(ctx, x, y, opts = {}) {
  const { radius = 11, hidden = false, facing = 0, hasCrown = false, alpha = 1 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  // shadow
  ctx.fillStyle = 'rgba(5, 2, 10, 0.45)';
  ctx.beginPath();
  ctx.ellipse(1.5, radius * 0.75, radius * 1.05, radius * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  // tail
  ctx.strokeStyle = '#e9a3a3';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-radius * 0.8, radius * 0.25);
  ctx.quadraticCurveTo(-radius * 1.9, radius * 0.1, -radius * 1.65, -radius * 0.65);
  ctx.stroke();
  // body
  const grad = ctx.createRadialGradient(-3, -4, 2, 0, 0, radius * 1.3);
  grad.addColorStop(0, '#d7d2de');
  grad.addColorStop(0.65, '#8f8aa3');
  grad.addColorStop(1, '#5b5570');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.02, radius * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hidden ? COLORS.bandEdge : '#fff1d6';
  ctx.lineWidth = 2;
  ctx.stroke();
  // ears
  ctx.fillStyle = '#c9c3d6';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(sx * radius * 0.62, -radius * 0.72, radius * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5b5570';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#e9a3b3';
    ctx.beginPath();
    ctx.arc(sx * radius * 0.62, -radius * 0.72, radius * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9c3d6';
  }
  // eyes
  ctx.fillStyle = '#1a0d22';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(sx * radius * 0.34 + Math.cos(facing) * 2, -radius * 0.1 + Math.sin(facing) * 1.5, radius * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  // nose
  ctx.fillStyle = '#f08fa3';
  ctx.beginPath();
  ctx.arc(Math.cos(facing) * radius * 0.85, Math.sin(facing) * radius * 0.55 + 2, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
  if (hasCrown) {
    drawCrownShape(ctx, 0, -radius * 1.55, radius * 1.6, { glow: true });
  }
  ctx.restore();
}

export function drawGuardActor(ctx, x, y, opts = {}) {
  const { radius = 12, facing = 0, color = COLORS.gold, name = '', suspicious = false, distracted = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(5, 2, 10, 0.5)';
  ctx.beginPath();
  ctx.ellipse(1.5, radius * 0.8, radius * 1.1, radius * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  // facing wedge
  ctx.save();
  ctx.rotate(facing);
  ctx.fillStyle = suspicious ? COLORS.red : color;
  ctx.beginPath();
  ctx.moveTo(radius * 0.4, -radius * 0.5);
  ctx.lineTo(radius * 1.55, 0);
  ctx.lineTo(radius * 0.4, radius * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // body
  const grad = ctx.createRadialGradient(-3, -4, 2, 0, 0, radius * 1.25);
  grad.addColorStop(0, '#6b5a78');
  grad.addColorStop(1, '#24152f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = distracted ? COLORS.violet : suspicious ? COLORS.red : color;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // cap
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -radius * 0.35, radius * 0.62, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#1a0d22';
  ctx.beginPath();
  ctx.arc(-radius * 0.28, radius * 0.08, 1.8, 0, Math.PI * 2);
  ctx.arc(radius * 0.28, radius * 0.08, 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (distracted) {
    drawText(ctx, '?', radius * 0.9, -radius * 0.9, { size: 15, weight: 800, family: 'Arial, sans-serif', color: COLORS.violet, align: 'center', baseline: 'middle' });
  }
  ctx.restore();
}

export function drawStar(ctx, cx, cy, r, color = COLORS.gold) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (Math.PI / 4) * i;
    const rad = i % 2 === 0 ? r : r * 0.38;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
