// Illustrations « splash art » des personnages : décor propre à chaque héros
// (ciel, silhouette, emblème et nom graffiti), puis le personnage au centre.
import { makeCanvas, outlined, radial, linear, lock, line, poly, paint, ellipse, seeded } from '../util.js';
import { drawHero, LOOKS } from './hero.js';

const cache = {};

// Illustrations envoyées pour les personnages : portraits/<id>.webp, si le fichier
// existe, il remplace le portrait dessiné par le code (voir preload dans assets.js).
export const portraitImages = new Map();

const BACKGROUNDS = {
  bvl42: { sky: ['#38102a', '#12061a'], glow: '#e0193c', far: '#33103e', near: '#0d0616', emblem: 'moon', tag: 'BVL42' },
  dreame: { sky: ['#43177e', '#150826'], glow: '#a24bff', far: '#2c1254', near: '#0d0616', emblem: 'crown', tag: 'DREAM-E', pillars: true },
  kai: { sky: ['#8a3410', '#1c0d20'], glow: '#ffad52', far: '#4a1e2e', near: '#120818', emblem: 'phones', tag: 'KAI', sun: '#ffd35a' },
  nova: { sky: ['#0d3a5c', '#081426'], glow: '#2fd6ff', far: '#11385c', near: '#081020', emblem: 'bolt', tag: 'NOVA' },
  rook: { sky: ['#54381a', '#171008'], glow: '#ffcf5a', far: '#3a2a14', near: '#120c06', emblem: 'shield', tag: 'ROOK', pillars: true },
  kai_neon: { sky: ['#470b57', '#0a0618'], glow: '#3dffd0', far: '#221046', near: '#08040f', emblem: 'disc', tag: 'NEON' },
  nova_dusk: { sky: ['#93304e', '#1c0d24'], glow: '#ff9a6b', far: '#4a1a30', near: '#120818', emblem: 'sun', tag: 'DUSK', sun: '#ffb63b' },
  rook_obsidian: { sky: ['#570d14', '#12060a'], glow: '#ff5a5a', far: '#2e0d16', near: '#0d0508', emblem: 'shield', tag: 'OBSIDIENNE', cracks: true },
  mad: { sky: ['#083844', '#050914'], glow: '#19d3e6', far: '#0b2638', near: '#04070f', emblem: 'bolt', tag: 'MꞤÐ', storm: true },
  kcoe: { sky: ['#471a7e', '#0d061a'], glow: '#8b3dff', far: '#261146', near: '#08040f', emblem: 'zero', tag: 'K-CØE' },
};

function hashId(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h || 1;
}

function drawEmblem(x, kind, cx, cy, col, dark) {
  x.save();
  x.shadowColor = col;
  x.shadowBlur = 14;
  if (kind === 'crown') {
    line(x, [cx - 26, cy + 12, cx - 28, cy - 14, cx - 10, cy - 1, cx, cy - 20, cx + 10, cy - 1, cx + 28, cy - 14, cx + 26, cy + 12], col, 6);
    line(x, [cx - 24, cy + 20, cx + 24, cy + 20], col, 4);
  } else if (kind === 'bolt') {
    poly(x, [cx + 7, cy - 24, cx - 13, cy + 4, cx - 1, cy + 4, cx - 8, cy + 24, cx + 15, cy - 6, cx + 2, cy - 6]);
    paint(x, col, 2);
  } else if (kind === 'moon') {
    ellipse(x, cx, cy, 17, 17, col, 0);
    ellipse(x, cx + 9, cy - 6, 14, 14, dark, 0);
  } else if (kind === 'phones') {
    x.beginPath();
    x.arc(cx, cy - 2, 20, Math.PI * 1.05, Math.PI * 1.95);
    x.lineWidth = 6; x.strokeStyle = col; x.stroke();
    ellipse(x, cx - 20, cy + 4, 6, 9, col, 0);
    ellipse(x, cx + 20, cy + 4, 6, 9, col, 0);
  } else if (kind === 'shield') {
    poly(x, [cx, cy - 22, cx + 19, cy - 15, cx + 17, cy + 6, cx, cy + 23, cx - 17, cy + 6, cx - 19, cy - 15]);
    paint(x, col, 2);
    poly(x, [cx, cy - 9, cx + 7, cy, cx, cy + 11, cx - 7, cy]);
    paint(x, dark, 1.5);
  } else if (kind === 'sun') {
    ellipse(x, cx, cy, 13, 13, col, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(x, [cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, cx + Math.cos(a) * 26, cy + Math.sin(a) * 26], col, 4);
    }
  } else if (kind === 'disc') {
    x.beginPath();
    x.arc(cx, cy, 17, 0, Math.PI * 2);
    x.lineWidth = 6; x.strokeStyle = col; x.stroke();
    ellipse(x, cx, cy, 6, 6, col, 0);
  } else if (kind === 'zero') {
    x.beginPath();
    x.ellipse(cx, cy, 16, 20, 0, 0, Math.PI * 2);
    x.lineWidth = 6; x.strokeStyle = col; x.stroke();
    line(x, [cx - 13, cy + 16, cx + 13, cy - 16], col, 6);
  }
  x.restore();
}

export function portrait(id) {
  if (cache[id]) return cache[id];
  const L = LOOKS[id];
  const B = BACKGROUNDS[id] || { sky: ['#2b1650', '#0d0618'], glow: L.accent, far: '#1c1030', near: '#08040f', emblem: 'crown', tag: id.toUpperCase() };
  const W = 440, H = 300;
  const out = makeCanvas(W, H);
  const x = out.getContext('2d');

  const custom = portraitImages.get(id);
  if (custom) {
    x.drawImage(custom, 0, 0, W, H);
    cache[id] = out;
    return out;
  }

  // ciel propre au personnage
  x.fillStyle = linear(x, 0, 0, 0, H, [0, B.sky[0], 1, B.sky[1]]);
  x.fillRect(0, 0, W, H);
  x.fillStyle = radial(x, 220, 150, 280, [0, B.glow + '59', 0.55, B.sky[1], 1, B.sky[0]]);
  x.fillRect(0, 0, W, H);

  const r = seeded(hashId(id));

  // sombres étoiles / étincelles
  x.globalAlpha = 0.55;
  for (let i = 0; i < 26; i++) {
    const px = r() * W, py = r() * 190;
    x.fillStyle = i % 3 === 0 ? '#ffffff' : B.glow;
    x.fillRect(px, py, 2, 2);
  }
  x.globalAlpha = 1;

  // soleil / lune / emblemes lumineux en arriere-plan
  if (B.sun) drawEmblem(x, 'sun', 338, 68, B.sun, B.sky[0]);
  else if (B.emblem === 'moon') drawEmblem(x, 'moon', 340, 70, B.glow, B.sky[0]);
  else drawEmblem(x, B.emblem, 352, 86, B.glow, B.sky[0]);

  // piliers de temple (DREAM-E, ROOK) ou skyline de la ville
  if (B.pillars) {
    x.fillStyle = B.far;
    for (const px of [14, 380]) {
      x.fillRect(px, 36, 30, H - 88);
      x.fillRect(px - 6, 24, 42, 14);
      x.fillRect(px - 6, H - 64, 42, 12);
    }
    x.globalAlpha = 0.35; x.fillStyle = B.glow;
    for (const px of [24, 390]) x.fillRect(px, 60, 10, H - 140);
    x.globalAlpha = 1;
  } else {
    let bx = 0;
    while (bx < W) {
      const bw = 30 + r() * 52, bh = 52 + r() * 92;
      x.fillStyle = B.far;
      x.fillRect(bx, H - 64 - bh, bw, bh + 64);
      x.globalAlpha = 0.75; x.fillStyle = B.glow;
      for (let wy = H - 56 - bh; wy < H - 74; wy += 15) {
        if (r() < 0.4) x.fillRect(bx + 5 + r() * (bw - 12), wy, 5, 7);
      }
      x.globalAlpha = 1;
      bx += bw + 4;
    }
  }

  // orage (MꞤÐ) : nuages, pluie et éclairs
  if (B.storm) {
    x.globalAlpha = 0.5; x.fillStyle = '#02040a';
    for (const [cx2, cy2, cr] of [[70, 22, 62], [220, 8, 80], [380, 26, 66]]) {
      x.beginPath(); x.ellipse(cx2, cy2, cr, cr * 0.42, 0, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 0.4; x.strokeStyle = '#7dd7e8'; x.lineWidth = 2;
    for (let i = 0; i < 42; i++) {
      const px = r() * W, py = r() * 210;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px - 7, py + 18); x.stroke();
    }
    x.globalAlpha = 1;
    for (const [bx2, col, lw] of [[70, '#ffd23b', 4], [368, '#19d3e6', 3]]) {
      const pts = [];
      let px = bx2, py = 30;
      pts.push(px, py);
      while (py < 150) { px += (r() - 0.5) * 34; py += 22 + r() * 20; pts.push(px, py); }
      x.save(); x.shadowColor = col; x.shadowBlur = 12;
      line(x, pts, col, lw);
      x.restore();
    }
  }

  // fissures incandescentes (ROOK Obsidienne)
  if (B.cracks) {
    x.save(); x.shadowColor = B.glow; x.shadowBlur = 9;
    for (let i = 0; i < 5; i++) {
      const pts = [];
      let px = 30 + r() * 380, py = H - 46;
      pts.push(px, py);
      for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 46; py -= 8 + r() * 12; pts.push(px, py); }
      line(x, pts, B.glow, 2.4);
    }
    x.restore();
  }

  // sol + liseré lumineux
  x.fillStyle = B.near;
  x.fillRect(0, H - 48, W, 48);
  x.globalAlpha = 0.85; x.fillStyle = B.glow;
  x.fillRect(0, H - 50, W, 3);
  x.globalAlpha = 1;

  // mouvement de graffiti d'origine, en moins
  x.globalAlpha = 0.45;
  for (let i = 0; i < 6; i++) {
    const px = r() * W, py = r() * H;
    lock(x, px, py, px + 50 + r() * 70, py - 50 - r() * 60, 4 + r() * 6, 5, i % 3 === 0 ? B.glow : i % 3 === 1 ? '#0a0612' : '#e9e4f5', 0);
  }
  x.globalAlpha = 1;

  // nom du personnage en graffiti derrière lui (comme sur les fiches)
  x.save();
  x.translate(16, 42);
  x.rotate(-0.04);
  x.textAlign = 'left';
  x.font = (B.tag.length > 6 ? 25 : 33) + 'px "Permanent Marker", cursive';
  x.lineWidth = 10;
  x.strokeStyle = 'rgba(5, 2, 10, 0.7)';
  x.strokeText(B.tag, 0, 0);
  x.fillStyle = B.glow;
  x.fillText(B.tag, 0, 0);
  x.restore();

  const art = makeCanvas(W, H);
  const a = art.getContext('2d');
  a.translate(220, 330);
  a.scale(2.95, 2.95);
  drawHero(a, L, { dir: 'down', anim: 'idle', t: 0.1 });
  x.drawImage(outlined(art, 5, L.rim), 0, 0);
  cache[id] = out;
  return out;
}
