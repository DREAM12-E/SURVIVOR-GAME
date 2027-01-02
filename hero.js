// Rig chibi vectoriel des héros. Origine : entre les pieds. La tête monte vers les y négatifs.
import { TAU, INK, poly, paint, ellipse, rrect, line, lock, linear } from '../util.js';

export const LOOKS = {
  bvl42: {
    skin: '#e9b993', skinShade: '#c68f6e', hair: '#17141d', hairHi: '#3b3547', streak: '#eeeaf6', streak2: '#c3142f',
    top: '#17151d', topHi: '#2d2937', graffiti: '#f1eff8', pants: '#1a1820', pantsMark: '#eeeaf6', shoe: '#f1eff8', shoeDark: '#17151d',
    eye: '#7fd4ff', mask: true, style: 'wild', rim: '#cfc9dd', accent: '#ffffff',
  },
  dreame: {
    skin: '#f6f0fa', skinShade: '#cfc0e6', hair: '#181022', hairHi: '#35244d', streak: '#8a2be8', streak2: '#b56bff',
    top: '#15111d', topHi: '#2c2240', graffiti: '#f4f0ff', pants: '#17131f', pantsMark: '#e9e2ff', shoe: '#eee8fb', shoeDark: '#15111d',
    eye: null, crown: '#a24bff', style: 'volume', rim: '#a95cff', accent: '#a24bff',
  },
  kai: {
    skin: '#f3c29b', skinShade: '#d4946e', hair: '#e8762b', hairHi: '#ffad52', streak: '#ffbf5c', streak2: '#c4521a',
    top: '#24467e', topHi: '#3565ad', graffiti: '#ffd35a', pants: '#2b2f3f', pantsMark: '#48506a', shoe: '#f4f4f4', shoeDark: '#d2433a',
    eye: '#5a2f17', style: 'short', headphones: '#ffd35a', rim: '#ffd7a8', accent: '#ffd35a',
  },
  nova: {
    skin: '#f8d3bd', skinShade: '#d9a38f', hair: '#9ee8ee', hairHi: '#e1fdff', streak: '#55bfe0', streak2: '#ffffff',
    top: '#b9c2d6', topHi: '#eef2fb', graffiti: '#2fd6ff', pants: '#252a3c', pantsMark: '#2fd6ff', shoe: '#dfe6f5', shoeDark: '#2fd6ff',
    eye: '#1689c9', style: 'long', rim: '#bdf6ff', accent: '#2fd6ff',
  },
  rook: {
    skin: '#d49a72', skinShade: '#ac7353', hair: '#5a3420', hairHi: '#86532f', streak: '#7a4a2c', streak2: '#3d2114',
    top: '#b9852f', topHi: '#edbf5d', graffiti: '#fff0bd', pants: '#463528', pantsMark: '#b9852f', shoe: '#8a6227', shoeDark: '#3c2a17',
    eye: '#2c1a10', style: 'short', scarf: '#c5302d', armor: true, rim: '#ffe2a0', accent: '#ffcf5a',
  },
  mad: {
    skin: '#d7e8e4', skinShade: '#a8c8c2', hair: '#7d8db3', hairHi: '#aab8d9', streak: '#19d3e6', streak2: '#ffd23b',
    top: '#131a2e', topHi: '#263254', graffiti: '#ffd23b', pants: '#10141f', pantsMark: '#19d3e6', shoe: '#e8f2f5', shoeDark: '#19d3e6',
    eye: '#ffd23b', hat: 'wide', style: 'wild', rim: '#ffe45e', accent: '#19d3e6',
  },
  kcoe: {
    skin: '#ece5fb', skinShade: '#c3b4e6', hair: '#8d6fd6', hairHi: '#c4aef5', streak: '#e9e2ff', streak2: '#6d28d9',
    top: '#d9d0ee', topHi: '#f2edff', graffiti: '#6d28d9', pants: '#2a1e40', pantsMark: '#a78bfa', shoe: '#241735', shoeDark: '#8b5cf6',
    eye: '#7c3aed', halo: '#9a5cff', collar: true, style: 'long', rim: '#c4aef5', accent: '#8b3dff',
  },
};
LOOKS.kai_neon = { ...LOOKS.kai, hair: '#ec3f93', hairHi: '#ff86c2', streak: '#ff9fd0', streak2: '#a81c66', top: '#191c2c', topHi: '#2c3252', graffiti: '#3dffd0', headphones: '#3dffd0', shoeDark: '#3dffd0', rim: '#8dffe6', accent: '#3dffd0' };
LOOKS.nova_dusk = { ...LOOKS.nova, hair: '#ff8f8f', hairHi: '#ffd0c4', streak: '#e0527a', streak2: '#ffe3d6', top: '#3a2348', topHi: '#5d3a73', graffiti: '#ff9a6b', pantsMark: '#ff9a6b', shoeDark: '#ff9a6b', eye: '#a8325a', rim: '#ffc2ae', accent: '#ff9a6b' };
LOOKS.rook_obsidian = { ...LOOKS.rook, hair: '#d8d8e0', hairHi: '#ffffff', streak: '#b6b6c4', streak2: '#8b8b9c', top: '#2a2833', topHi: '#4b4759', graffiti: '#ff4b4b', pantsMark: '#ff4b4b', scarf: '#6e2bd6', shoe: '#3d3a4a', rim: '#ff9a9a', accent: '#ff4b4b' };

const HEAD_Y = -50;

/** Masse de cheveux hérissée : spikes = [angle en degrés, longueur, courbure] */
function spikes(ctx, cx, cy, rx, ry, list, fill) {
  const pt = (deg, k) => [cx + Math.cos((deg * Math.PI) / 180) * rx * k, cy + Math.sin((deg * Math.PI) / 180) * ry * k];
  ctx.beginPath();
  for (let i = 0; i < list.length; i++) {
    const [deg, len, bend] = list[i];
    const prev = list[(i - 1 + list.length) % list.length][0];
    const next = list[(i + 1) % list.length][0];
    const d1 = ((deg - prev + 360) % 360) / 2;
    const d2 = ((next - deg + 360) % 360) / 2;
    const a = pt(deg - d1, 0.93);
    const b = pt(deg + d2, 0.93);
    const tip = pt(deg + bend, len);
    if (i === 0) ctx.moveTo(a[0], a[1]);
    const c1 = pt(deg - d1 * 0.2 + bend * 0.3, (len + 1) * 0.52);
    const c2 = pt(deg + d2 * 0.45 + bend * 0.5, (len + 1) * 0.5);
    ctx.quadraticCurveTo(c1[0], c1[1], tip[0], tip[1]);
    ctx.quadraticCurveTo(c2[0], c2[1], b[0], b[1]);
  }
  ctx.closePath();
  paint(ctx, fill, 2.2);
}

const STYLES = {
  wild: [[180, 1.34, -14], [210, 1.42, 10], [238, 1.28, 12], [262, 1.52, 16], [292, 1.3, 12], [320, 1.46, 10], [350, 1.34, 16], [18, 1.24, 14], [48, 1.04, 6], [90, 0.9, 0], [132, 1.04, -6], [158, 1.26, -14]],
  volume: [[180, 1.46, -12], [207, 1.5, 12], [236, 1.42, 16], [266, 1.5, 12], [296, 1.46, 14], [326, 1.5, 14], [356, 1.46, 16], [24, 1.36, 14], [54, 1.18, 10], [90, 0.92, 0], [126, 1.18, -10], [154, 1.38, -14]],
  short: [[180, 1.12, -8], [212, 1.2, 8], [244, 1.22, 14], [276, 1.34, 14], [308, 1.22, 14], [340, 1.18, 12], [15, 1.08, 8], [55, 0.95, 0], [90, 0.9, 0], [125, 0.95, 0], [162, 1.1, -8]],
  long: [[185, 1.14, -6], [220, 1.14, 6], [260, 1.2, 10], [300, 1.18, 8], [340, 1.14, 8], [20, 1.16, 6], [50, 1.6, 6], [75, 1.3, 2], [105, 1.3, -2], [130, 1.6, -6], [162, 1.16, -6]],
};

function graffitiTorso(ctx, L, x) {
  const c = L.graffiti;
  line(ctx, [x - 8, -26, x - 4, -19, x - 1, -25, x + 2, -18], c, 1.5);
  line(ctx, [x + 5, -27, x + 9, -22, x + 4, -20], c, 1.3);
  line(ctx, [x - 7, -15, x - 2, -17, x + 1, -14, x + 7, -17], c, 1.2);
}

function leg(ctx, L, x, lift, swing) {
  ctx.save();
  ctx.translate(x, -15);
  ctx.rotate(swing);
  const h = 13 - lift;
  rrect(ctx, -5, -1, 10, h, 3.5, L.pants, 2);
  line(ctx, [-3, 2, 2, h * 0.5, -2, h - 4], L.pantsMark, 1.6);
  // chaussure
  ctx.beginPath();
  ctx.roundRect(-6, h - 3, 12.5, 7.5, [4, 4, 3, 3]);
  paint(ctx, L.shoe, 2);
  ctx.fillStyle = L.shoeDark;
  ctx.fillRect(-4.5, h + 1.6, 9.5, 2);
  ctx.restore();
}

function arm(ctx, L, sx, sy, angle, len = 15) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  rrect(ctx, -4.4, -2, 8.8, len, 4, L.top, 2);
  line(ctx, [-2, 3, 2, 6, -1, 9], L.graffiti, 1.2);
  ellipse(ctx, 0, len + 1, 4, 4, L.skin, 1.8);
  ctx.restore();
}

function torso(ctx, L, w, back, side) {
  ctx.beginPath();
  ctx.moveTo(-w, -30);
  ctx.quadraticCurveTo(0, -35, w, -30);
  ctx.lineTo(w + 2, -13);
  ctx.quadraticCurveTo(0, -9, -w - 2, -13);
  ctx.closePath();
  paint(ctx, linear(ctx, -w, -30, w, -12, [0, L.topHi, 0.55, L.top]), 2.2);
  if (L.armor) {
    ellipse(ctx, -w, -27, 6, 5.5, L.topHi, 2);
    ellipse(ctx, w, -27, 6, 5.5, L.topHi, 2);
    line(ctx, [-w + 2, -17, w - 2, -17], L.graffiti, 2);
    if (!back && !side) poly(ctx, [0, -28, 5, -22, 0, -15, -5, -22]), paint(ctx, '#ffe9a6', 1.5);
  } else if (back) {
    // couronne taguée dans le dos
    line(ctx, [-7, -17, -8, -25, -3, -21, 0, -27, 3, -21, 8, -25, 7, -17, -7, -17], L.graffiti, 1.6);
  } else {
    graffitiTorso(ctx, L, side ? -1 : 0);
    if (!side && !L.mask) line(ctx, [0, -31, 0, -13], INK, 1.4);
  }
}

function crown(ctx, x, y, color, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.12);
  const pts = [-11, 5, -13, -8, -5, -1, 0, -11, 5, -1, 13, -8, 11, 5];
  poly(ctx, pts);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.strokeStyle = '#efe0ff';
  ctx.lineWidth = 1;
  ctx.stroke();
  line(ctx, [-9, 9, 10, 8], color, 2.2);
  ctx.restore();
}

function eyes(ctx, L, dir, hit, dead) {
  const list = dir === 'side' ? [9] : [-8, 8];
  for (const ex of list) {
    const ey = HEAD_Y + 2;
    if (dead) {
      line(ctx, [ex - 3, ey - 3, ex + 3, ey + 3], INK, 2);
      line(ctx, [ex + 3, ey - 3, ex - 3, ey + 3], INK, 2);
      continue;
    }
    if (hit) {
      const s = ex < 0 ? 1 : -1;
      line(ctx, [ex - 3 * s, ey - 3, ex + 2 * s, ey, ex - 3 * s, ey + 3], INK, 2);
      continue;
    }
    if (!L.eye) continue;
    const slant = ex < 0 ? 1 : -1;
    if (L.mask) {
      ctx.save();
      ctx.shadowColor = L.eye;
      ctx.shadowBlur = 9;
      poly(ctx, [ex - 5, ey - 1.5 - slant * 1.5, ex + 5, ey - 1.5 + slant * 1.5, ex + 3, ey + 3.4, ex - 3, ey + 3.4]);
      ctx.fillStyle = L.eye;
      ctx.fill();
      ctx.restore();
      ellipse(ctx, ex, ey + 0.8, 1.6, 1.8, '#ffffff', 0);
      line(ctx, [ex - 6, ey - 2.6 - slant * 2, ex + 6, ey - 2.6 + slant * 2], INK, 2.2);
    } else {
      ellipse(ctx, ex, ey + 1, 3.4, 4.4, '#fff', 1.2);
      ellipse(ctx, ex + (dir === 'side' ? 1 : 0), ey + 1.5, 2.5, 3.5, L.eye, 0);
      ellipse(ctx, ex - 0.8, ey - 0.3, 1.1, 1.3, '#fff', 0);
      line(ctx, [ex - 4.5, ey - 4.2, ex + 4.5, ey - 4.6], INK, 2);
    }
  }
}

function maskCollar(ctx, L, dir) {
  if (dir === 'down') {
    poly(ctx, [-21, -44, -9, -41, 0, -43.5, 9, -41, 21, -44, 17, -26, 0, -22, -17, -26]);
  } else if (dir === 'side') {
    poly(ctx, [-16, -41, 4, -42, 23, -45, 19, -29, 6, -25, -14, -28]);
  } else {
    poly(ctx, [-20, -40, 0, -36, 20, -40, 17, -26, 0, -23, -17, -26]);
  }
  paint(ctx, linear(ctx, 0, -44, 0, -24, [0, L.topHi, 0.6, L.top]), 2.2);
  const o = dir === 'side' ? 6 : 0;
  for (let i = -2; i <= 2; i++) {
    const x = i * 6.4 + o;
    poly(ctx, [x - 2.4, -38, x + 2.4, -38, x + (i % 2 ? 1 : -0.5), -29 + Math.abs(i)]);
    ctx.fillStyle = L.graffiti;
    ctx.fill();
  }
}

function headShape(ctx, L, dir) {
  ctx.beginPath();
  if (dir === 'side') {
    ctx.moveTo(-17, -55);
    ctx.bezierCurveTo(-18, -74, 19, -74, 18, -54);
    ctx.quadraticCurveTo(22, -47, 18, -43);
    ctx.bezierCurveTo(16, -31, -16, -31, -17, -46);
  } else {
    ctx.moveTo(-19, -54);
    ctx.bezierCurveTo(-19, -76, 19, -76, 19, -54);
    ctx.bezierCurveTo(20, -28, -20, -28, -19, -54);
  }
  ctx.closePath();
  paint(ctx, L.skin, 2.2);
}

function backHair(ctx, L, dir, sway) {
  const list = STYLES[L.style];
  const vol = L.style === 'volume';
  const ox = dir === 'side' ? -4 : 0;
  spikes(ctx, ox + sway * 0.6, HEAD_Y - 9, vol ? 23 : 21.5, vol ? 21 : 20, list, L.hair);
  if (L.style === 'long') {
    lock(ctx, ox - 17, -52, ox - 25 - sway * 2, -16, 6, -5, L.hair, 2);
    if (dir !== 'side') lock(ctx, 17, -52, 25 - sway * 2, -16, 6, 5, L.hair, 2);
  }
  // mèches colorées dans la masse
  lock(ctx, ox - 10, -68, ox - 27 + sway, -64, 3.6, 4, L.streak, 1);
  lock(ctx, ox + 8, -71, ox + 24 + sway, -76, 3.4, 4, L.streak, 1);
  if (L.style === 'volume' || L.style === 'long') {
    lock(ctx, ox - 2, -73, ox - 10 + sway, -86, 3, -3, L.streak2, 1);
    lock(ctx, ox + 14, -60, ox + 31, -51, 3, -3, L.streak, 1);
    lock(ctx, ox - 14, -58, ox - 30, -48, 3, 3, L.streak, 1);
  }
}

function frontHair(ctx, L, dir, sway) {
  const long = L.style === 'short' ? 0.75 : 1;
  const cover = L.style === 'volume'; // DREAM-E : yeux cachés sous la frange
  const H = HEAD_Y;
  // calotte
  ctx.beginPath();
  if (dir === 'side') {
    ctx.moveTo(-19, H + 2);
    ctx.bezierCurveTo(-24, H - 30, 20, H - 34, 21, H - 10);
    ctx.quadraticCurveTo(6, H - 16, -6, H - 9);
    ctx.quadraticCurveTo(-8, H + 4, -14, H + 9);
  } else {
    ctx.moveTo(-21, H - 2);
    ctx.bezierCurveTo(-24, H - 32, 24, H - 32, 21, H - 2);
    ctx.quadraticCurveTo(12, H - 16, 0, H - 14);
    ctx.quadraticCurveTo(-12, H - 16, -21, H - 2);
  }
  ctx.closePath();
  paint(ctx, L.hair, 2);
  const s = sway;
  const bangs = dir === 'side'
    ? [[-2, -19, -13 + s, 2, 5, -4], [3, -19, 4 + s, cover ? 3 : -5, 5.4, -3], [9, -17, 17 + s, cover ? 1 : -6, 4.6, -3], [-9, -15, -19, 11, 4.6, 3]]
    : [[-10, -19, -21 + s, 4, 5.6, 4], [-4, -20, -10 + s, cover ? 5 : -4, 5.8, 4], [3, -21, -1 + s, cover ? 7 : -1, 5.4, -2], [6, -20, 11 + s, cover ? 4 : -5, 5.8, -4], [11, -18, 21 + s, 3, 5.4, -4]];
  bangs.forEach(([x0, y0, x1, y1, w, b], i) => {
    lock(ctx, x0, H + y0, x1, H + y1 * long, w, b, L.hair, 1.5);
    let col = null;
    if (L.style === 'wild') col = i === 1 ? L.streak : i === 3 ? L.streak2 : null;
    else if (i === 1 || i === 3) col = i === 1 ? L.streak : L.streak2;
    if (col) lock(ctx, x0 + 1, H + y0 + 2, x0 + (x1 - x0) * 0.82, H + (y0 + (y1 * long - y0) * 0.82), w * 0.48, b, col, 0.6);
  });
  if (L.style === 'wild') {
    // signature BVL42 : croix rouge et mèche blanche
    const o = dir === 'side' ? 4 : 0;
    lock(ctx, o - 15, H - 20, o - 9, H - 3, 2.6, 2, L.streak2, 0.8);
    lock(ctx, o - 7, H - 15, o - 17, H - 8, 1.8, -1, L.streak2, 0.8);
    lock(ctx, o + 2, H - 23, o + 16, H - 9, 2.8, -4, L.streak, 0.8);
  }
  // reflets
  line(ctx, [-13, H - 22, -5, H - 27, 4, H - 27.5], L.hairHi, 2.4);
  line(ctx, [9, H - 25.5, 13, H - 22], L.hairHi, 2);
  // épi
  lock(ctx, 1, H - 27, 10 + s * 1.5, H - 40, 2.6, -6, L.hair, 1.4);
}

function fullBackHair(ctx, L, sway) {
  const H = HEAD_Y;
  spikes(ctx, sway * 0.5, H - 6, 21, 20, STYLES[L.style], L.hair);
  if (L.style === 'long') {
    for (const [x, x1, y1] of [[-12, -20, -14], [0, 0, -10], [12, 20, -14]]) lock(ctx, x, H - 4, x1 - sway * 2, y1, 8.5, 0, L.hair, 1.8);
    lock(ctx, -4, H - 12, -8, -18, 2.4, -3, L.streak, 0.6);
    lock(ctx, 7, H - 10, 12, -22, 2.4, 3, L.streak2, 0.6);
  }
  lock(ctx, -8, H - 18, -19 + sway, H + 4, 3.8, 5, L.streak, 0.8);
  lock(ctx, 6, H - 20, 17 + sway, H - 2, 3.6, -5, L.style === 'wild' ? L.streak2 : L.streak, 0.8);
  lock(ctx, 0, H - 14, 2 + sway, H + 9, 3.4, 3, L.hairHi, 0.6);
  line(ctx, [-12, H - 20, -3, H - 25, 8, H - 23], L.hairHi, 2.4);
  lock(ctx, 1, H - 26, 10 + sway, H - 39, 2.6, -6, L.hair, 1.4);
}

function accessories(ctx, L, dir) {
  if (L.headphones) {
    ctx.beginPath();
    ctx.arc(dir === 'side' ? -3 : 0, HEAD_Y - 4, 24, Math.PI * 1.13, Math.PI * 1.87);
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = L.headphones;
    ctx.stroke();
    const xs = dir === 'side' ? [-5] : [-22, 22];
    for (const x of xs) {
      ellipse(ctx, x, HEAD_Y + 1, 6, 8.5, '#262a3a', 2);
      ellipse(ctx, x, HEAD_Y + 1, 3, 5, L.headphones, 0);
    }
  }
  if (L.collar && dir !== 'up') {
    // col montant du manteau (sans motif)
    if (dir === 'side') poly(ctx, [-13, -42, 3, -43, 18, -40, 14, -29, 1, -27, -11, -30]);
    else poly(ctx, [-18, -42, -7, -44, 7, -44, 18, -42, 15, -28, 0, -25, -15, -28]);
    paint(ctx, linear(ctx, 0, -44, 0, -26, [0, L.topHi, 1, L.top]), 2);
    line(ctx, dir === 'side' ? [-9, -34, 13, -33] : [-14, -33, 14, -33], L.graffiti, 2);
  }
  if (L.halo) {
    ctx.save();
    ctx.translate(dir === 'side' ? -3 : 1, HEAD_Y - 45);
    ctx.rotate(dir === 'side' ? -0.24 : -0.13);
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 5.2, 0, 0, TAU);
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 2.6; ctx.strokeStyle = L.halo; ctx.stroke();
    // éclat détaché : le halo est brisé
    ctx.beginPath();
    ctx.ellipse(17, -6, 4.5, 1.6, -0.5, 0, TAU);
    ctx.lineWidth = 3; ctx.strokeStyle = L.halo; ctx.stroke();
    ctx.restore();
  }
  if (L.hat === 'wide') {
    const hatCol = '#141b30', hatHi = '#263254';
    const ox = dir === 'side' ? 2 : 0;
    // cornes turquoise
    lock(ctx, ox - 15, HEAD_Y - 28, ox - 25, HEAD_Y - 50, 6.5, -7, L.streak, 1.6);
    if (dir !== 'side') lock(ctx, ox + 15, HEAD_Y - 28, ox + 25, HEAD_Y - 50, 6.5, 7, L.streak, 1.6);
    // bord large + calotte
    ellipse(ctx, ox, HEAD_Y - 19, dir === 'side' ? 27 : 32, 7, hatCol, 2, dir === 'side' ? -0.06 : -0.03);
    ctx.beginPath();
    ctx.moveTo(ox - 19, HEAD_Y - 20);
    ctx.quadraticCurveTo(ox - 17, HEAD_Y - 42, ox, HEAD_Y - 43);
    ctx.quadraticCurveTo(ox + 17, HEAD_Y - 42, ox + 19, HEAD_Y - 20);
    ctx.closePath();
    paint(ctx, linear(ctx, ox - 19, HEAD_Y - 43, ox + 19, HEAD_Y - 20, [0, hatHi, 1, hatCol]), 2);
    line(ctx, [ox - 19, HEAD_Y - 24, ox + 19, HEAD_Y - 24], L.streak, 2.4);
    if (dir === 'down') {
      // lunettes à verres bleus
      line(ctx, [ox - 18, HEAD_Y - 27, ox + 18, HEAD_Y - 27], '#0d1220', 4);
      for (const gx of [-9, 9]) {
        ellipse(ctx, ox + gx, HEAD_Y - 27, 5.2, 5.2, '#35b6ff', 2);
        ellipse(ctx, ox + gx - 1.8, HEAD_Y - 29, 1.5, 1.5, '#dff7ff', 0);
      }
      // petit éclair jaune accroché au bord
      poly(ctx, [ox + 20, HEAD_Y - 13, ox + 14, HEAD_Y - 4, ox + 19, HEAD_Y - 4, ox + 12, HEAD_Y + 4]);
      paint(ctx, L.streak2, 1.2);
    } else if (dir === 'side') {
      ellipse(ctx, ox + 6, HEAD_Y - 27, 5.2, 5.2, '#35b6ff', 2);
      ellipse(ctx, ox + 4.2, HEAD_Y - 29, 1.5, 1.5, '#dff7ff', 0);
    }
  }
}

/**
 * pose = { dir:'down'|'up'|'side', anim:'idle'|'run'|'attack'|'hit'|'death', t:0..1 }
 */
export function drawHero(ctx, look, pose) {
  const L = look;
  const { dir, anim, t } = pose;
  const ph = t * TAU;
  let bob = 0, lean = 0, sway = 0, liftL = 0, liftR = 0, swL = 0, swR = 0, armL = 0.28, armR = -0.28, squash = 1;

  if (anim === 'idle') {
    bob = Math.sin(ph) * 1.4;
    squash = 1 + Math.sin(ph) * 0.012;
    sway = Math.sin(ph + 1) * 0.8;
  } else if (anim === 'run') {
    bob = -Math.abs(Math.sin(ph)) * 4 + 1;
    sway = Math.cos(ph) * 2;
    if (dir === 'side') {
      lean = 0.1;
      swL = Math.sin(ph) * 0.9;
      swR = -Math.sin(ph) * 0.9;
      liftL = Math.max(0, Math.cos(ph)) * 3;
      liftR = Math.max(0, -Math.cos(ph)) * 3;
      armL = -Math.sin(ph) * 1.1;
      armR = Math.sin(ph) * 1.1;
    } else {
      liftL = Math.max(0, Math.sin(ph)) * 6;
      liftR = Math.max(0, -Math.sin(ph)) * 6;
      armL = 0.45 + Math.sin(ph) * 0.35;
      armR = -0.45 + Math.sin(ph) * 0.35;
      lean = Math.sin(ph) * 0.035;
    }
  } else if (anim === 'attack') {
    const s = t < 0.25 ? -t * 2 : Math.sin(Math.min(1, (t - 0.25) / 0.6) * Math.PI * 0.6);
    lean = (dir === 'side' ? 0.22 : 0.08) * s;
    bob = t > 0.25 ? 2 : -1;
    sway = -s * 3;
    swL = 0.35;
    swR = -0.35;
    if (dir === 'side') {
      armR = 1.6 - t * 4.4;
      armL = 0.8;
    } else {
      armR = -2.4 + t * 2.6;
      armL = 0.9;
    }
  } else if (anim === 'hit') {
    lean = -0.18;
    bob = -2;
    armL = 1.5;
    armR = -1.5;
    swL = 0.4;
    swR = -0.4;
    sway = -3;
  }

  const dead = anim === 'death';
  ctx.save();
  if (dead) {
    ctx.translate(42, -18);
    ctx.rotate(-Math.PI / 2 + 0.08);
    armL = 1.2;
    armR = -0.4;
  }

  // jambes (restent au sol)
  if (dir === 'side') {
    leg(ctx, L, -2, liftR, swR);
  } else {
    leg(ctx, L, -6.5, liftL, swL * 0.4);
    leg(ctx, L, 6.5, liftR, swR * 0.4);
  }

  ctx.translate(0, bob);
  ctx.translate(0, -14);
  ctx.rotate(lean);
  ctx.scale(1 / squash, squash);
  ctx.translate(0, 14);

  if (L.scarf) {
    lock(ctx, dir === 'side' ? -6 : 10, -31, dir === 'side' ? -30 : 24 + sway, -18 + Math.sin(ph) * 3, 5, 5, L.scarf, 1.8);
  }

  if (dir === 'down') {
    backHair(ctx, L, dir, sway);
    torso(ctx, L, 12, false, false);
    arm(ctx, L, -12, -28, armL);
    arm(ctx, L, 12, -28, armR);
    headShape(ctx, L, dir);
    ctx.fillStyle = L.skinShade;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(-17, HEAD_Y - 10, 34, 7);
    ctx.globalAlpha = 1;
    eyes(ctx, L, dir, anim === 'hit', dead);
    if (L.mask) maskCollar(ctx, L, dir);
    else {
      if (anim === 'hit') ellipse(ctx, 0, -38, 3, 3.4, '#5b1e30', 1.4);
      else line(ctx, [-4.5, -40, -1, -38, 3, -38.5, 6, -41], INK, 1.8);
      if (L.scarf) rrect(ctx, -14, -35, 28, 8, 4, L.scarf, 2);
      else if (!L.armor) {
        poly(ctx, [-13, -34, -4, -29, -10, -24]);
        paint(ctx, L.topHi, 1.6);
        poly(ctx, [13, -34, 4, -29, 10, -24]);
        paint(ctx, L.topHi, 1.6);
      }
    }
    frontHair(ctx, L, dir, sway);
    accessories(ctx, L, dir);
  } else if (dir === 'up') {
    arm(ctx, L, -12, -28, armL);
    arm(ctx, L, 12, -28, armR);
    torso(ctx, L, 12, true, false);
    headShape(ctx, L, 'down');
    if (L.mask) maskCollar(ctx, L, dir);
    if (L.scarf) rrect(ctx, -14, -35, 28, 8, 4, L.scarf, 2);
    fullBackHair(ctx, L, sway);
    accessories(ctx, L, dir);
  } else {
    arm(ctx, L, -2, -27, armL);
    backHair(ctx, L, dir, sway - 2);
    torso(ctx, L, 9.5, false, true);
    ctx.save();
    ctx.translate(0, 14 - bob * 0.3);
    ctx.translate(0, -14);
    ctx.restore();
    headShape(ctx, L, dir);
    eyes(ctx, L, dir, anim === 'hit', dead);
    if (L.mask) maskCollar(ctx, L, dir);
    else {
      line(ctx, [10, -39, 14, -38.5, 17, -40.5], INK, 1.7);
      if (L.scarf) rrect(ctx, -11, -35, 25, 8, 4, L.scarf, 2);
    }
    frontHair(ctx, L, dir, sway - 1);
    accessories(ctx, L, dir);
  }

  // jambe avant + bras avant en vue de profil
  if (dir === 'side') {
    arm(ctx, L, 1, -27, armR);
    ctx.save();
    ctx.translate(0, -bob);
    leg(ctx, L, 3, liftL, swL);
    ctx.restore();
  }

  if (L.crown) crown(ctx, (dir === 'side' ? -2 : 3) + sway * 0.4, HEAD_Y - 44 + Math.sin(ph + 2) * 2, L.crown, 0.92);
  ctx.restore();
}
