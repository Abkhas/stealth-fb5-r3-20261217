// The twenty backstage cover kinds. Each kind has its own silhouette pattern and palette.
export const COVER_KINDS = [
  { id: 0, name: 'Costume Rail', blurb: 'Hanging coats on a rolling rack.', base: '#2f7f86', edge: '#9ce6df', accent: '#f4c95d', pattern: 'rail' },
  { id: 1, name: 'Prop Trunk', blurb: 'Brass-cornered travelling trunk.', base: '#8a4f2f', edge: '#e2a46b', accent: '#ffd36a', pattern: 'trunk' },
  { id: 2, name: 'Wardrobe', blurb: 'Tall double-door costume cupboard.', base: '#5b2a66', edge: '#c28bdc', accent: '#ffcf70', pattern: 'wardrobe' },
  { id: 3, name: 'Sandbag Stack', blurb: 'Canvas bags stacked on a pallet.', base: '#7c6b3f', edge: '#d8c58a', accent: '#f4e3ae', pattern: 'sandbag' },
  { id: 4, name: 'Velvet Drape', blurb: 'Heavy folded curtain pile.', base: '#3d2b86', edge: '#a697ff', accent: '#63ddff', pattern: 'drape' },
  { id: 5, name: 'Mask Crate', blurb: 'Slatted crate of papier-mache faces.', base: '#a35a24', edge: '#ffc27a', accent: '#fff0c8', pattern: 'crate' },
  { id: 6, name: 'Stage Cannon', blurb: 'Retired thunder-cannon on a carriage.', base: '#3c424d', edge: '#aab6c8', accent: '#f2b84b', pattern: 'cannon' },
  { id: 7, name: 'Piano', blurb: 'Upright rehearsal piano.', base: '#3a2528', edge: '#b9877c', accent: '#fff1d6', pattern: 'piano' },
  { id: 8, name: 'Scenery Flat', blurb: 'Painted flat leaning on its frame.', base: '#3d5d7a', edge: '#9dc4e2', accent: '#ffd36a', pattern: 'flat' },
  { id: 9, name: 'Rope Coil', blurb: 'Fly-floor rope coiled on a pallet.', base: '#8a6a3f', edge: '#e5c48f', accent: '#fff1d6', pattern: 'rope' },
  { id: 10, name: 'Makeup Table', blurb: 'Mirror table with greasepaint pots.', base: '#8a4664', edge: '#f0a9c3', accent: '#ffe3a8', pattern: 'makeup' },
  { id: 11, name: 'Sword Rack', blurb: 'Blunted stage blades in a wooden rack.', base: '#56606f', edge: '#c7d3e3', accent: '#ffd36a', pattern: 'swords' },
  { id: 12, name: 'Drum Case', blurb: 'Round bass drum in a red case.', base: '#9a2f3e', edge: '#f08a96', accent: '#ffe0a3', pattern: 'drum' },
  { id: 13, name: 'Lantern Crate', blurb: 'Footlight lanterns in straw.', base: '#9a6b1f', edge: '#ffd77a', accent: '#fff6c9', pattern: 'lantern' },
  { id: 14, name: 'Ladder', blurb: 'Short wooden step ladder laid flat.', base: '#7a5634', edge: '#d8ad7a', accent: '#ffe1a8', pattern: 'ladder' },
  { id: 15, name: 'Bench', blurb: 'Green room bench with a velvet seat.', base: '#3f6b4f', edge: '#9ad3a9', accent: '#f1d28b', pattern: 'bench' },
  { id: 16, name: 'Curtain Spool', blurb: 'Spare curtain roll on a spindle.', base: '#5e3b8c', edge: '#c5a6ff', accent: '#63ddff', pattern: 'spool' },
  { id: 17, name: 'Trapdoor', blurb: 'Raised stage trap with iron rings.', base: '#4d342c', edge: '#b58d74', accent: '#ffcf70', pattern: 'trapdoor' },
  { id: 18, name: 'Music Stand', blurb: 'Orchestra stand with a score.', base: '#6d5a2d', edge: '#e7d18f', accent: '#fff1d6', pattern: 'stand' },
  { id: 19, name: 'Coat Rack', blurb: 'Hat stand crowded with capes.', base: '#6a3d35', edge: '#d9a08c', accent: '#ffd36a', pattern: 'coatrack' },
];

export const COVER_KIND_COUNT = COVER_KINDS.length;

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawPattern(ctx, kind, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (kind.pattern) {
    case 'rail': {
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 22);
      ctx.lineTo(x + w - 10, y + 22);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const hx = x + 18 + i * ((w - 36) / 3);
        ctx.strokeStyle = kind.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(hx, y + 22);
        ctx.lineTo(hx, y + 34);
        ctx.stroke();
        ctx.fillStyle = i % 2 ? '#c95a68' : '#e7c06a';
        ctx.beginPath();
        ctx.moveTo(hx - 8, y + 34);
        ctx.lineTo(hx + 8, y + 34);
        ctx.lineTo(hx + 5, y + h - 16);
        ctx.lineTo(hx - 5, y + h - 16);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'trunk': {
      ctx.strokeStyle = kind.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 9, y + 12, w - 18, h - 24);
      ctx.beginPath();
      ctx.moveTo(x + 9, cy);
      ctx.lineTo(x + w - 9, cy);
      ctx.stroke();
      for (const [bx, by] of [[x + 9, y + 12], [x + w - 9, y + 12], [x + 9, y + h - 12], [x + w - 9, y + h - 12]]) {
        ctx.fillStyle = kind.accent;
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = kind.edge;
      ctx.fillRect(cx - 6, cy - 6, 12, 12);
      break;
    }
    case 'wardrobe': {
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
      ctx.beginPath();
      ctx.moveTo(cx, y + 10);
      ctx.lineTo(cx, y + h - 10);
      ctx.stroke();
      ctx.fillStyle = kind.accent;
      ctx.beginPath();
      ctx.arc(cx - 8, cy, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 18, y + 18, w / 2 - 26, h - 36);
      ctx.strokeRect(cx + 8, y + 18, w / 2 - 26, h - 36);
      break;
    }
    case 'sandbag': {
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 2; col++) {
          const bw = w / 2 - 12;
          const bh = h / 3 - 8;
          const bx = x + 8 + col * (w / 2) + (row % 2 ? 3 : 0);
          const by = y + 8 + row * (h / 3);
          rr(ctx, bx, by, bw, bh, 9);
          ctx.fillStyle = row % 2 ? kind.edge : kind.accent;
          ctx.globalAlpha = 0.82;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = kind.base;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      break;
    }
    case 'drape': {
      for (let i = 0; i < 5; i++) {
        const fx = x + 12 + i * ((w - 24) / 4);
        ctx.strokeStyle = i % 2 ? kind.edge : kind.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fx, y + 12);
        ctx.bezierCurveTo(fx - 8, y + h * 0.35, fx + 8, y + h * 0.65, fx, y + h - 12);
        ctx.stroke();
      }
      break;
    }
    case 'crate': {
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 9, y + 9, w - 18, h - 18);
      ctx.beginPath();
      ctx.moveTo(x + 9, y + 9);
      ctx.lineTo(x + w - 9, y + h - 9);
      ctx.moveTo(x + w - 9, y + 9);
      ctx.lineTo(x + 9, y + h - 9);
      ctx.stroke();
      ctx.fillStyle = kind.accent;
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = kind.base;
      ctx.beginPath();
      ctx.arc(cx - 4, cy - 2, 2, 0, Math.PI * 2);
      ctx.arc(cx + 4, cy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'cannon': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.35);
      ctx.fillStyle = kind.edge;
      ctx.fillRect(-w * 0.34, -9, w * 0.68, 18);
      ctx.fillStyle = kind.base;
      ctx.fillRect(-w * 0.34, -4, w * 0.68, 8);
      ctx.fillStyle = kind.accent;
      ctx.beginPath();
      ctx.arc(-w * 0.22, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#1d2027';
      ctx.beginPath();
      ctx.arc(x + w * 0.22, y + h * 0.72, 10, 0, Math.PI * 2);
      ctx.arc(x + w * 0.72, y + h * 0.72, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'piano': {
      ctx.fillStyle = kind.accent;
      ctx.fillRect(x + 10, y + h * 0.55, w - 20, 14);
      ctx.fillStyle = kind.base;
      for (let i = 0; i < 7; i++) {
        const kx = x + 12 + i * ((w - 24) / 7);
        ctx.fillRect(kx + 4, y + h * 0.55, 3, 10);
      }
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 10, y + 10, w - 20, h * 0.4);
      ctx.fillStyle = kind.edge;
      ctx.beginPath();
      ctx.arc(x + w * 0.34, y + h * 0.3, 5, 0, Math.PI * 2);
      ctx.arc(x + w * 0.66, y + h * 0.3, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'flat': {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
      ctx.strokeStyle = kind.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 12);
      ctx.lineTo(x + w - 12, y + h - 12);
      ctx.moveTo(x + w - 12, y + 12);
      ctx.lineTo(x + 12, y + h - 12);
      ctx.stroke();
      ctx.fillStyle = kind.edge;
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'rope': {
      ctx.strokeStyle = kind.accent;
      ctx.lineWidth = 4;
      for (let r = 10; r <= 28; r += 8) {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(r, w / 2 - 8, h / 2 - 8), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 18, cy + 18);
      ctx.quadraticCurveTo(cx + 30, cy + 28, cx + 24, cy + 34);
      ctx.stroke();
      break;
    }
    case 'makeup': {
      ctx.fillStyle = '#ffe9f1';
      ctx.fillRect(x + 14, y + 10, w - 28, h * 0.36);
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 14, y + 10, w - 28, h * 0.36);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = ['#e85d75', '#ffd36a', '#63ddff', '#a47bff'][i];
        ctx.beginPath();
        ctx.arc(x + 22 + i * ((w - 44) / 3), y + h * 0.68, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'swords': {
      for (let i = 0; i < 3; i++) {
        const sx = x + 22 + i * ((w - 44) / 2);
        ctx.strokeStyle = kind.edge;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(sx, y + 12);
        ctx.lineTo(sx, y + h - 16);
        ctx.stroke();
        ctx.strokeStyle = kind.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx - 8, y + h - 28);
        ctx.lineTo(sx + 8, y + h - 28);
        ctx.stroke();
      }
      break;
    }
    case 'drum': {
      ctx.fillStyle = kind.accent;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = kind.base;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'lantern': {
      for (let i = 0; i < 2; i++) {
        const lx = x + 26 + i * (w - 52);
        const ly = cy - 4;
        ctx.fillStyle = kind.accent;
        ctx.beginPath();
        ctx.arc(lx, ly, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = kind.edge;
        ctx.lineWidth = 3;
        ctx.strokeRect(lx - 9, ly - 16, 18, 6);
        ctx.beginPath();
        ctx.moveTo(lx - 15, ly);
        ctx.lineTo(lx + 15, ly);
        ctx.stroke();
      }
      break;
    }
    case 'ladder': {
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + 22, y + 10);
      ctx.lineTo(x + 22, y + h - 10);
      ctx.moveTo(x + w - 22, y + 10);
      ctx.lineTo(x + w - 22, y + h - 10);
      ctx.stroke();
      ctx.strokeStyle = kind.accent;
      ctx.lineWidth = 4;
      for (let i = 1; i <= 3; i++) {
        const ly = y + 10 + i * ((h - 20) / 4);
        ctx.beginPath();
        ctx.moveTo(x + 22, ly);
        ctx.lineTo(x + w - 22, ly);
        ctx.stroke();
      }
      break;
    }
    case 'bench': {
      ctx.fillStyle = kind.edge;
      ctx.fillRect(x + 10, y + 16, w - 20, 12);
      ctx.fillStyle = kind.accent;
      ctx.fillRect(x + 10, y + h - 34, w - 20, 10);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 10, y + 34, w - 20, h - 74);
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 10, y + 16, w - 20, h - 38);
      break;
    }
    case 'spool': {
      ctx.fillStyle = kind.accent;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = kind.edge;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = kind.base;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 8, cy);
      ctx.lineTo(x + w - 8, cy);
      ctx.stroke();
      break;
    }
    case 'trapdoor': {
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 10);
      ctx.lineTo(x + w - 10, y + h - 10);
      ctx.moveTo(x + w - 10, y + 10);
      ctx.lineTo(x + 10, y + h - 10);
      ctx.stroke();
      ctx.strokeStyle = kind.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx - 12, cy, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 12, cy, 8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'stand': {
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, y + 12);
      ctx.lineTo(cx, y + h - 14);
      ctx.moveTo(cx - 18, y + h - 14);
      ctx.lineTo(cx + 18, y + h - 14);
      ctx.stroke();
      ctx.fillStyle = kind.accent;
      ctx.beginPath();
      ctx.moveTo(cx - 26, y + 18);
      ctx.lineTo(cx + 26, y + 14);
      ctx.lineTo(cx + 22, y + 42);
      ctx.lineTo(cx - 22, y + 46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = kind.base;
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 15, y + 26 + i * 6);
        ctx.lineTo(cx + 15, y + 23 + i * 6);
        ctx.stroke();
      }
      break;
    }
    case 'coatrack':
    default: {
      ctx.strokeStyle = kind.edge;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, y + 12);
      ctx.lineTo(cx, y + h - 14);
      ctx.moveTo(cx - 18, y + h - 14);
      ctx.lineTo(cx + 18, y + h - 14);
      ctx.stroke();
      ctx.fillStyle = kind.accent;
      ctx.beginPath();
      ctx.arc(cx, y + 14, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a4d8f';
      ctx.beginPath();
      ctx.moveTo(cx - 22, y + 30);
      ctx.quadraticCurveTo(cx - 8, y + 20, cx, y + 34);
      ctx.quadraticCurveTo(cx + 10, y + 20, cx + 22, y + 30);
      ctx.lineTo(cx + 16, y + h - 22);
      ctx.lineTo(cx - 16, y + h - 22);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

export function drawCoverBlock(ctx, kindIndex, x, y, w, h, opts = {}) {
  const kind = COVER_KINDS[kindIndex % COVER_KINDS.length];
  const inset = 2;
  const bx = x + inset;
  const by = y + inset;
  const bw = w - inset * 2;
  const bh = h - inset * 2;
  ctx.save();
  if (!opts.noShadow) {
    ctx.fillStyle = 'rgba(8, 3, 12, 0.42)';
    rr(ctx, bx + 4, by + 5, bw, bh, 10);
    ctx.fill();
  }
  const grad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  grad.addColorStop(0, kind.base);
  grad.addColorStop(1, '#1d1226');
  rr(ctx, bx, by, bw, bh, 10);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = kind.edge;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.save();
  rr(ctx, bx + 2, by + 2, bw - 4, bh - 4, 8);
  ctx.clip();
  ctx.globalAlpha = 0.9;
  drawPattern(ctx, kind, bx, by, bw, bh);
  ctx.restore();
  if (bw >= 78 && bh >= 68) {
    ctx.fillStyle = 'rgba(10, 5, 16, 0.72)';
    rr(ctx, bx + 6, by + bh - 21, bw - 12, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#fff1d6';
    ctx.font = '700 8.5px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kind.name.toUpperCase(), bx + bw / 2, by + bh - 13.5);
  }
  ctx.restore();
}
