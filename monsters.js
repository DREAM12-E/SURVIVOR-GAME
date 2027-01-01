// Monstres et boss : dessinés face à droite, origine au sol, t ∈ [0,1) = cycle d'animation.
import { TAU, INK, poly, paint, ellipse, rrect, line, lock, radial, linear } from '../util.js';

const S = (t, o = 0) => Math.sin(t * TAU + o);

function glowEye(ctx, x, y, r, color) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ellipse(ctx, x, y, r, r * 0.8, color, 0);
  ctx.restore();
  ellipse(ctx, x + r * 0.2, y - r * 0.2, r * 0.35, r * 0.35, '#fff', 0);
}

function teeth(ctx, x, y, w, n, h) {
  for (let i = 0; i < n; i++) {
    const a = x + (w / n) * i;
    poly(ctx, [a, y, a + w / n, y, a + w / n / 2, y + h]);
    paint(ctx, '#f4efe4', 0.8);
  }
}

function ghoul(ctx, t, body, dark, eye) {
  const b = Math.abs(S(t)) * 2.5;
  for (const [x, p] of [[-6, 0], [7, Math.PI]]) {
    const lift = Math.max(0, S(t, p)) * 4;
    rrect(ctx, x - 4, -11 - lift, 8, 11, 3, dark);
  }
  lock(ctx, -10, -24 - b, -18, -7 - b + S(t) * 3, 4, -4, dark, 1.8);
  ctx.beginPath();
  ctx.moveTo(-13, -10 - b);
  ctx.bezierCurveTo(-18, -32 - b, 12, -36 - b, 13, -12 - b);
  ctx.quadraticCurveTo(0, -5 - b, -13, -10 - b);
  paint(ctx, body);
  ellipse(ctx, 3, -33 - b, 14, 13, body);
  ellipse(ctx, -3, -39 - b, 5, 3, 'rgba(255,255,255,0.22)', 0, -0.5);
  line(ctx, [-6, -22 - b, 0, -18 - b, -4, -14 - b], dark, 2);
  glowEye(ctx, 4, -34 - b, 3.4, eye);
  glowEye(ctx, 13, -34 - b, 2.8, eye);
  line(ctx, [0, -39 - b, 8, -37 - b], INK, 2);
  ellipse(ctx, 9, -26 - b, 5.5, 2.8, '#26070f', 1.4);
  teeth(ctx, 5, -28 - b, 9, 3, 3);
  lock(ctx, 5, -21 - b, 22, -19 - b + S(t) * 3, 3.6, -3, body, 1.8);
  ellipse(ctx, 22, -19 - b + S(t) * 3, 4, 3.5, body);
}

function imp(ctx, t) {
  const y = -24 + S(t) * 3;
  const flap = S(t * 2) * 10;
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(d * 7, y - 2);
    ctx.quadraticCurveTo(d * 18, y - 18 - flap, d * 29, y - 8 - flap);
    ctx.quadraticCurveTo(d * 22, y - 6, d * 21, y + 1 - flap * 0.4);
    ctx.quadraticCurveTo(d * 16, y - 3, d * 13, y + 5);
    ctx.closePath();
    paint(ctx, '#8d1837');
  }
  ellipse(ctx, 0, y, 10, 11, '#e0324f');
  poly(ctx, [-8, y - 7, -10, y - 18, -2, y - 10]);
  paint(ctx, '#3d0b18', 1.5);
  poly(ctx, [4, y - 10, 13, y - 18, 9, y - 6]);
  paint(ctx, '#3d0b18', 1.5);
  glowEye(ctx, 1, y - 2, 2.8, '#ffe14a');
  glowEye(ctx, 8, y - 2, 2.4, '#ffe14a');
  teeth(ctx, 0, y + 3, 9, 3, 3.5);
  lock(ctx, -7, y + 7, -18, y + 14 + S(t) * 3, 2, 5, '#e0324f', 1.2);
}

function golem(ctx, t, stone, hi, core) {
  const b = Math.abs(S(t)) * 2;
  for (const [x, p] of [[-13, 0], [12, Math.PI]]) {
    const l = Math.max(0, S(t, p)) * 4;
    rrect(ctx, x - 8, -15 - l, 16, 15, 5, stone, 2.4);
  }
  poly(ctx, [-26, -40 - b, -15, -57 - b, 10, -60 - b, 27, -45 - b, 22, -17 - b, -18, -13 - b]);
  paint(ctx, linear(ctx, -20, -60, 20, -10, [0, hi, 0.7, stone]), 2.6);
  line(ctx, [-16, -45 - b, -6, -36 - b, -10, -25 - b], INK, 1.6);
  line(ctx, [16, -36 - b, 9, -30 - b, 13, -21 - b], INK, 1.6);
  ctx.save();
  ctx.shadowColor = core;
  ctx.shadowBlur = 12;
  poly(ctx, [1, -37 - b, 8, -29 - b, 1, -21 - b, -6, -29 - b]);
  paint(ctx, core, 1.5);
  ctx.restore();
  rrect(ctx, -3, -56 - b, 24, 16, 6, hi, 2.4);
  glowEye(ctx, 6, -48 - b, 3, core);
  glowEye(ctx, 15, -48 - b, 3, core);
  for (const [x, d] of [[-27, -1], [26, 1]]) {
    const sw = S(t, d > 0 ? 0 : Math.PI) * 4;
    ellipse(ctx, x + sw * 0.4, -32 - b, 8, 11, stone, 2.4);
    rrect(ctx, x - 9 + sw, -23 - b, 18, 17, 7, hi, 2.4);
  }
}

function cultist(ctx, t) {
  const y = S(t) * 2;
  poly(ctx, [-15, -2, -10, -30 + y, 10, -30 + y, 16, -2, 8, -7, 2, -1, -5, -7]);
  paint(ctx, linear(ctx, -10, -30, 10, 0, [0, '#7b48b8', 1, '#351f5c']), 2.2);
  line(ctx, [0, -26 + y, 1, -8], '#e4b84a', 2);
  ctx.beginPath();
  ctx.moveTo(-14, -28 + y);
  ctx.bezierCurveTo(-18, -52 + y, -2, -58 + y, -8, -60 + y);
  ctx.bezierCurveTo(14, -56 + y, 20, -42 + y, 14, -27 + y);
  ctx.quadraticCurveTo(0, -22 + y, -14, -28 + y);
  paint(ctx, '#5a328f', 2.2);
  ellipse(ctx, 4, -37 + y, 9.5, 10, '#0d0716', 1.6);
  glowEye(ctx, 3, -38 + y, 2.4, '#ff5cf0');
  glowEye(ctx, 10, -38 + y, 2.1, '#ff5cf0');
  line(ctx, [18, -42 + y, 20, 0], '#6a4326', 3.5);
  ctx.save();
  ctx.shadowColor = '#ff5cf0';
  ctx.shadowBlur = 14;
  ellipse(ctx, 18, -47 + y, 5.5 + S(t * 2), 5.5 + S(t * 2), radial(ctx, 18, -47 + y, 7, [0, '#fff', 1, '#e23bd8']), 1.4);
  ctx.restore();
  ellipse(ctx, 18, -22 + y, 3.6, 3.6, '#c9a6e8', 1.6);
}

function bomber(ctx, t) {
  const p = 1 + S(t * 2) * 0.05;
  const b = Math.abs(S(t)) * 3;
  for (const [x, o] of [[-8, 0], [9, Math.PI]]) ellipse(ctx, x, -3 - Math.max(0, S(t, o)) * 4, 6, 4, '#4a1c14');
  ellipse(ctx, 0, -21 - b, 18 * p, 17 / p, radial(ctx, -5, -28 - b, 30, [0, '#ffb44a', 0.45, '#f0641f', 1, '#a32410']), 2.4);
  line(ctx, [-14, -14 - b, -7, -18 - b, -9, -10 - b], '#ffd76a', 1.6);
  rrect(ctx, -6, -43 - b, 12, 8, 2, '#4b4454', 2);
  ctx.beginPath();
  ctx.moveTo(0, -43 - b);
  ctx.quadraticCurveTo(2, -54 - b, 11, -51 - b);
  ctx.strokeStyle = '#d9c59a';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const f = 4 + S(t * 3) * 1.6;
  ctx.save();
  ctx.shadowColor = '#ffd23a';
  ctx.shadowBlur = 12;
  poly(ctx, [11, -51 - b - f * 1.6, 13, -53 - b, 11 + f * 1.5, -51 - b, 13, -49 - b, 11, -51 - b + f, 9, -49 - b, 11 - f, -51 - b, 9, -53 - b]);
  ctx.fillStyle = '#fff3a0';
  ctx.fill();
  ctx.restore();
  line(ctx, [-2, -30 - b, 6, -26 - b], INK, 3);
  line(ctx, [17, -31 - b, 10, -26 - b], INK, 3);
  ellipse(ctx, 3, -23 - b, 2.8, 3.2, '#fff4d0', 1.2);
  ellipse(ctx, 12, -23 - b, 2.6, 3.2, '#fff4d0', 1.2);
  ellipse(ctx, 4, -23 - b, 1.2, 1.6, INK, 0);
  ellipse(ctx, 13, -23 - b, 1.2, 1.6, INK, 0);
  ellipse(ctx, 8, -13 - b, 7, 3.6, '#36100b', 1.4);
  teeth(ctx, 2, -16 - b, 12, 4, 3);
}

function knight(ctx, t) {
  const b = Math.abs(S(t)) * 2;
  lock(ctx, -8, -44 - b, -30, -6 + S(t) * 3, 9, 6, '#8f1029', 2);
  for (const [x, o] of [[-9, 0], [9, Math.PI]]) rrect(ctx, x - 6, -18 - Math.max(0, S(t, o)) * 4, 12, 18, 4, '#2a2735', 2.4);
  poly(ctx, [-16, -46 - b, 16, -46 - b, 12, -16 - b, -12, -16 - b]);
  paint(ctx, linear(ctx, -16, -46, 16, -16, [0, '#55506a', 0.6, '#262333']), 2.6);
  poly(ctx, [0, -40 - b, 7, -32 - b, 0, -22 - b, -7, -32 - b]);
  paint(ctx, '#c4203e', 1.6);
  for (const d of [-1, 1]) {
    ellipse(ctx, d * 17, -42 - b, 9, 8, '#3a3649', 2.4);
    poly(ctx, [d * 17, -48 - b, d * 27, -55 - b, d * 23, -43 - b]);
    paint(ctx, '#d9d2c4', 1.6);
  }
  rrect(ctx, -12, -67 - b, 25, 23, 9, '#332f42', 2.6);
  for (const d of [-1, 1]) lock(ctx, d * 10, -63 - b, d * 22, -82 - b, 4.6, d * 7, '#d9d2c4', 1.8);
  rrect(ctx, -5, -58 - b, 18, 6, 2, INK, 0);
  glowEye(ctx, 1, -55 - b, 2.4, '#ff3048');
  glowEye(ctx, 9, -55 - b, 2.4, '#ff3048');
  ctx.save();
  ctx.translate(20, -28 - b);
  ctx.rotate(0.5 + S(t) * 0.15);
  rrect(ctx, -3.5, -40, 7, 36, 3, '#c9cddd', 2);
  line(ctx, [0, -36, 0, -9], '#ff3048', 1.6);
  rrect(ctx, -10, -5, 20, 5, 2, '#e0b04a', 2);
  rrect(ctx, -2.5, 0, 5, 11, 2, '#4a2c20', 1.8);
  ctx.restore();
}

function zombie(ctx, t) {
  const b = Math.abs(S(t)) * 2;
  for (const [x, o] of [[-6, 0], [6, Math.PI]]) {
    const l = Math.max(0, S(t, o)) * 4;
    rrect(ctx, x - 4.5, -14 - l, 9, 12, 3, '#3a4766');
    rrect(ctx, x - 5, -5 - l, 12, 6, 3, '#2a2028');
  }
  rrect(ctx, -11, -32 - b, 22, 21, 7, '#9a5136', 2.2);
  line(ctx, [-4, -31 - b, -1, -22 - b, -5, -15 - b], '#5f2c1e', 2);
  line(ctx, [2, -20 - b, 8, -24 - b], '#e8dcc0', 2);
  ellipse(ctx, 2, -41 - b, 13, 12.5, '#b9d0a4');
  ctx.beginPath();
  ctx.arc(1, -45 - b, 13, Math.PI, TAU);
  ctx.closePath();
  paint(ctx, '#33548c', 2.2);
  rrect(ctx, 6, -47 - b, 16, 5, 2, '#2a4474', 1.8);
  ellipse(ctx, 4, -39 - b, 3.6, 3.6, '#fff6c2', 1.4);
  ellipse(ctx, 12, -39 - b, 2.6, 2.6, '#fff6c2', 1.2);
  ellipse(ctx, 5, -39 - b, 1.4, 1.4, '#a31b1b', 0);
  ellipse(ctx, 12.5, -39 - b, 1.1, 1.1, '#a31b1b', 0);
  line(ctx, [3, -33 - b, 7, -31 - b, 10, -33 - b, 13, -31 - b], INK, 1.6);
  for (const o of [0, 5]) {
    rrect(ctx, 3 + o, -28 - b + o + S(t, o) * 1.5, 17, 6, 3, '#9a5136', 1.8);
    ellipse(ctx, 21 + o, -25 - b + o + S(t, o) * 1.5, 3.6, 3.4, '#b9d0a4', 1.6);
  }
}

function wraith(ctx, t) {
  const y = S(t) * 4;
  ctx.save();
  ctx.globalAlpha = 0.94;
  ctx.beginPath();
  ctx.moveTo(-17, -26 + y);
  ctx.bezierCurveTo(-18, -58 + y, 18, -58 + y, 17, -26 + y);
  ctx.quadraticCurveTo(16, -12 + y, 20, -4 + y + S(t, 1) * 4);
  ctx.quadraticCurveTo(8, -10 + y, 5, -3 + y + S(t, 2) * 4);
  ctx.quadraticCurveTo(-1, -12 + y, -8, -2 + y + S(t, 3) * 4);
  ctx.quadraticCurveTo(-12, -11 + y, -28, -8 + y + S(t, 4) * 4);
  ctx.quadraticCurveTo(-18, -16 + y, -17, -26 + y);
  paint(ctx, linear(ctx, 0, -55, 0, 0, [0, '#e4f6ff', 0.5, '#8fc4e8', 1, 'rgba(80,110,190,0.55)']), 2.2);
  ctx.restore();
  ellipse(ctx, 0, -34 + y, 5, 7, '#101a33', 1.4, 0.2);
  ellipse(ctx, 12, -34 + y, 4, 6, '#101a33', 1.4, -0.2);
  glowEye(ctx, 1, -33 + y, 1.8, '#6df2ff');
  glowEye(ctx, 12, -33 + y, 1.6, '#6df2ff');
  ellipse(ctx, 7, -22 + y, 3.4, 5 + S(t), '#101a33', 1.4);
  lock(ctx, 12, -24 + y, 28, -30 + y + S(t) * 3, 3.6, 4, '#b8dff5', 1.6);
}

function drone(ctx, t) {
  for (let i = 0; i < 4; i++) {
    const d = i < 2 ? -1 : 1;
    const l = Math.max(0, S(t, i * 1.7)) * 5;
    const x = d * (10 + (i % 2) * 8);
    line(ctx, [d * 6, -20, x * 1.35, -27 - l, x * 1.65, -l], INK, 6);
    line(ctx, [d * 6, -20, x * 1.35, -27 - l, x * 1.65, -l], '#8b93ab', 3);
  }
  ellipse(ctx, 0, -20, 14, 12, radial(ctx, -4, -26, 22, [0, '#eef2ff', 0.5, '#9aa3bd', 1, '#3c4258']), 2.4);
  ellipse(ctx, 6, -20, 7, 7, '#141827', 1.8);
  glowEye(ctx, 7, -20, 4, '#35f0ff');
  line(ctx, [-5, -31, -9, -40], INK, 2);
  ellipse(ctx, -9, -41, 2.4, 2.4, S(t * 2) > 0 ? '#ff4d6d' : '#5a1a28', 1.2);
}

function turret(ctx, t) {
  const y = -30 + S(t) * 3;
  ctx.save();
  ctx.globalAlpha = 0.7;
  ellipse(ctx, 0, y + 20, 10, 3 + S(t * 3), '#5ff0ff', 0);
  ctx.restore();
  for (const d of [-1, 1]) {
    poly(ctx, [d * 12, y - 8, d * 27, y - 14, d * 24, y + 6, d * 12, y + 8]);
    paint(ctx, '#5b5a86', 2);
  }
  ellipse(ctx, 0, y, 15, 15, radial(ctx, -5, y - 7, 25, [0, '#f5f2ff', 0.5, '#a8a2d0', 1, '#433d6b']), 2.4);
  rrect(ctx, 8, y - 6, 16, 12, 3, '#2b2848', 2);
  glowEye(ctx, 22, y, 4, '#ff4fd8');
  line(ctx, [-8, y - 6, -2, y - 9], '#ff4fd8', 2.5);
}

function wolf(ctx, t) {
  const b = S(t * 2) * 1.5;
  lock(ctx, -17, -22, -33, -34 + S(t) * 5, 5, -6, '#6c4a36', 2);
  for (const [x, o, c] of [[-14, 0, '#4d3326'], [6, 2.4, '#4d3326'], [-8, 3.1, '#6c4a36'], [13, 5.5, '#6c4a36']]) {
    const a = S(t, o) * 5;
    line(ctx, [x, -17, x + a, -2 - Math.max(0, S(t, o + 1.5)) * 4], INK, 9);
    line(ctx, [x, -17, x + a, -2 - Math.max(0, S(t, o + 1.5)) * 4], c, 5);
  }
  ellipse(ctx, -2, -22 + b, 20, 12, '#7d573e', 2.4);
  ellipse(ctx, 0, -17 + b, 13, 5, '#c9a583', 0);
  poly(ctx, [6, -38 + b, 7, -51 + b, 15, -40 + b]);
  paint(ctx, '#5a3b2a', 1.8);
  ellipse(ctx, 16, -30 + b, 12, 11, '#8a6247', 2.4);
  poly(ctx, [18, -40 + b, 25, -50 + b, 26, -36 + b]);
  paint(ctx, '#6c4a36', 1.8);
  rrect(ctx, 22, -30 + b, 13, 9, 4, '#c9a583', 2);
  ellipse(ctx, 34, -28 + b, 2.6, 2.4, INK, 0);
  glowEye(ctx, 21, -33 + b, 2.6, '#ffd02e');
  line(ctx, [16, -39 + b, 25, -35 + b], INK, 2.2);
  teeth(ctx, 24, -22 + b, 9, 3, 3.5);
}

function shroom(ctx, t) {
  const sq = S(t) * 0.08;
  ctx.save();
  ctx.scale(1 + sq, 1 - sq);
  rrect(ctx, -10, -22, 20, 22, 8, '#efe3c8', 2.2);
  ellipse(ctx, 0, -13, 2.4, 3, INK, 0);
  ellipse(ctx, 7, -13, 2.2, 3, INK, 0);
  line(ctx, [-3, -18, 2, -16], INK, 1.8);
  line(ctx, [10, -18, 5, -16], INK, 1.8);
  ctx.beginPath();
  ctx.moveTo(-23, -19);
  ctx.bezierCurveTo(-24, -52, 24, -52, 23, -19);
  ctx.quadraticCurveTo(0, -27, -23, -19);
  paint(ctx, linear(ctx, 0, -45, 0, -20, [0, '#ef5a46', 1, '#a61f2c']), 2.4);
  ellipse(ctx, -10, -34, 5, 4, '#fff1d8', 1);
  ellipse(ctx, 7, -39, 4, 3, '#fff1d8', 1);
  ellipse(ctx, 14, -27, 3.4, 2.8, '#fff1d8', 1);
  ctx.restore();
}

/* ---------------- BOSS ---------------- */

function titan(ctx, t) {
  const b = Math.abs(S(t)) * 3;
  for (const [x, o] of [[-30, 0], [28, Math.PI]]) {
    const l = Math.max(0, S(t, o)) * 7;
    rrect(ctx, x - 17, -38 - l, 34, 38, 8, '#63616e', 3);
    rrect(ctx, x - 20, -13 - l, 40, 14, 5, '#46444f', 3);
  }
  for (const x of [-34, -22]) line(ctx, [x, -110 - b, x - 14, -140 - b, x - 7, -146 - b], '#8a4a2c', 4);
  poly(ctx, [-56, -95 - b, -36, -122 - b, 22, -126 - b, 56, -102 - b, 43, -42 - b, -40, -36 - b]);
  paint(ctx, linear(ctx, -40, -125, 40, -30, [0, '#b9b6c2', 0.45, '#807d8c', 1, '#4e4b58']), 3.4);
  line(ctx, [-40, -95 - b, -20, -80 - b, -28, -60 - b, -14, -48 - b], INK, 2.5);
  line(ctx, [40, -90 - b, 25, -72 - b, 33, -55 - b], INK, 2.5);
  line(ctx, [-44, -70 - b, -20, -66 - b], '#ffcc2e', 6);
  ctx.save();
  ctx.shadowColor = '#ff8a1e';
  ctx.shadowBlur = 24 + S(t * 2) * 8;
  ellipse(ctx, 3, -74 - b, 17, 17, radial(ctx, 3, -74 - b, 18, [0, '#fff6c0', 0.5, '#ffa41e', 1, '#c43d00']), 3);
  ctx.restore();
  rrect(ctx, 0, -150 - b, 30, 44, 7, '#33323d', 3.4);
  [['#ff3b3b', -140], ['#ffb21e', -128], ['#3dff8a', -116]].forEach(([c, y], i) => {
    ellipse(ctx, 15, y - b, 5, 5, Math.floor(t * 3) === i ? c : '#55505c', 1.6);
  });
  for (const [x, o] of [[-62, Math.PI], [62, 0]]) {
    const sw = S(t, o) * 8;
    ellipse(ctx, x, -96 - b, 19, 19, '#8c8998', 3.4);
    rrect(ctx, x - 13 + sw * 0.5, -85 - b, 26, 36, 9, '#6d6a78', 3);
    rrect(ctx, x - 21 + sw, -55 - b, 42, 38, 11, '#9a97a6', 3.4);
    for (let i = -1; i < 2; i++) line(ctx, [x + sw + i * 10, -30 - b, x + sw + i * 10, -19 - b], INK, 2);
  }
}

function reaper(ctx, t) {
  const y = S(t) * 6;
  ctx.beginPath();
  ctx.moveTo(-38, -90 + y);
  ctx.quadraticCurveTo(-52, -40 + y, -62, -10 + y + S(t, 1) * 7);
  ctx.quadraticCurveTo(-36, -26 + y, -28, -2 + y + S(t, 2) * 7);
  ctx.quadraticCurveTo(-12, -28 + y, 2, -4 + y + S(t, 3) * 7);
  ctx.quadraticCurveTo(12, -30 + y, 34, -6 + y + S(t, 4) * 7);
  ctx.quadraticCurveTo(44, -50 + y, 36, -92 + y);
  ctx.closePath();
  paint(ctx, linear(ctx, 0, -100, 0, 0, [0, '#3b3450', 0.6, '#17121f', 1, '#30204a']), 3.4);
  ctx.beginPath();
  ctx.moveTo(-34, -84 + y);
  ctx.bezierCurveTo(-42, -134 + y, -8, -148 + y, -24, -158 + y);
  ctx.bezierCurveTo(26, -148 + y, 48, -116 + y, 34, -84 + y);
  ctx.quadraticCurveTo(0, -70 + y, -34, -84 + y);
  paint(ctx, '#2a2338', 3.4);
  ellipse(ctx, 6, -102 + y, 22, 22, '#e9e2d2', 2.6);
  ellipse(ctx, -1, -105 + y, 7, 8, INK, 0);
  ellipse(ctx, 19, -105 + y, 6, 7.5, INK, 0);
  glowEye(ctx, 0, -104 + y, 3.6, '#ff2d55');
  glowEye(ctx, 19, -104 + y, 3.2, '#ff2d55');
  poly(ctx, [9, -96 + y, 13, -90 + y, 6, -90 + y]);
  paint(ctx, INK, 0);
  for (let i = -2; i < 4; i++) line(ctx, [i * 5 + 5, -86 + y, i * 5 + 5, -79 + y], INK, 1.6);
  ctx.save();
  ctx.translate(46, -62 + y);
  ctx.rotate(0.12 + S(t) * 0.1);
  line(ctx, [0, -84, 0, 55], INK, 10);
  line(ctx, [0, -84, 0, 55], '#6b4a34', 5);
  ctx.beginPath();
  ctx.moveTo(4, -86);
  ctx.bezierCurveTo(-34, -108, -72, -86, -84, -48);
  ctx.bezierCurveTo(-56, -76, -28, -74, 2, -66);
  ctx.closePath();
  paint(ctx, linear(ctx, -80, -100, 0, -60, [0, '#ff6a86', 0.4, '#e9ecf8', 1, '#7b8096']), 3);
  ellipse(ctx, 0, -20, 8, 7, '#e9e2d2', 2.4);
  ctx.restore();
}

function voidQueen(ctx, t) {
  const y = S(t) * 6;
  for (let i = 0; i < 6; i++) {
    const d = i % 2 ? 1 : -1;
    const k = Math.floor(i / 2);
    lock(ctx, d * 14, -62 + y + k * 6, d * (60 - k * 10) + S(t, i) * 10, -18 + k * 12 + y, 10, d * 18, k % 2 ? '#4b1d82' : '#33125e', 2.6);
  }
  for (const d of [-1, 1]) {
    poly(ctx, [d * 16, -84 + y, d * 74, -142 + y - S(t) * 8, d * 62, -96 + y, d * 80, -82 + y, d * 44, -74 + y, d * 48, -52 + y, d * 16, -62 + y]);
    paint(ctx, linear(ctx, 0, -140, 0, -50, [0, '#c46bff', 1, '#2c0f52']), 3);
  }
  poly(ctx, [-18, -82 + y, 18, -82 + y, 34, -14 + y, 0, -30 + y, -34, -14 + y]);
  paint(ctx, linear(ctx, -20, -80, 20, -10, [0, '#7a33c4', 1, '#1f0a3c']), 3.2);
  ctx.save();
  ctx.shadowColor = '#ff6df2';
  ctx.shadowBlur = 20;
  poly(ctx, [0, -76 + y, 8, -64 + y, 0, -52 + y, -8, -64 + y]);
  paint(ctx, '#ff8cf5', 2);
  ctx.restore();
  for (const d of [-1, 1]) lock(ctx, d * 12, -108 + y, d * 34, -62 + y + S(t, d) * 5, 10, d * 8, '#e7d8ff', 2.4);
  ellipse(ctx, 0, -101 + y, 20, 21, '#d7c2f2', 3);
  lock(ctx, -4, -122 + y, -22, -96 + y, 9, 6, '#f2e9ff', 2);
  lock(ctx, 2, -122 + y, 23, -100 + y, 9, -6, '#f2e9ff', 2);
  glowEye(ctx, -7, -100 + y, 4, '#ff2fd0');
  glowEye(ctx, 10, -100 + y, 4, '#ff2fd0');
  line(ctx, [-5, -89 + y, 2, -87 + y, 9, -90 + y], '#5b1470', 2.4);
  ctx.save();
  ctx.shadowColor = '#b44dff';
  ctx.shadowBlur = 18;
  poly(ctx, [-22, -116 + y, -30, -150 + y, -13, -130 + y, 0, -160 + y, 13, -130 + y, 30, -150 + y, 22, -116 + y, 0, -123 + y]);
  paint(ctx, linear(ctx, 0, -160, 0, -115, [0, '#fff', 0.35, '#d08bff', 1, '#6c1fc4']), 3);
  ctx.restore();
}

function omega(ctx, t) {
  const b = Math.abs(S(t)) * 3;
  for (const [x, o] of [[-28, 0], [28, Math.PI]]) {
    const l = Math.max(0, S(t, o)) * 7;
    poly(ctx, [x - 11, -54 - l, x + 11, -54 - l, x + 16, -8 - l, x - 16, -8 - l]);
    paint(ctx, '#3b4052', 3);
    rrect(ctx, x - 22, -14 - l, 44, 15, 5, '#dfe4f2', 3);
    ellipse(ctx, x, -34 - l, 9, 9, '#dfe4f2', 2.4);
  }
  rrect(ctx, -24, -64 - b, 48, 18, 6, '#2a2e3d', 3);
  poly(ctx, [-48, -124 - b, 48, -124 - b, 36, -68 - b, 0, -56 - b, -36, -68 - b]);
  paint(ctx, linear(ctx, -45, -125, 45, -55, [0, '#ffffff', 0.5, '#b9c0d6', 1, '#5d6580']), 3.4);
  line(ctx, [-36, -112 - b, -18, -104 - b, -18, -78 - b], '#2a2e3d', 4);
  line(ctx, [36, -112 - b, 18, -104 - b, 18, -78 - b], '#2a2e3d', 4);
  ctx.save();
  ctx.shadowColor = '#2ff3ff';
  ctx.shadowBlur = 26 + S(t * 2) * 8;
  ellipse(ctx, 0, -92 - b, 15, 15, radial(ctx, 0, -92 - b, 16, [0, '#fff', 0.5, '#43e9ff', 1, '#0d6f99']), 3.4);
  ctx.restore();
  rrect(ctx, -18, -148 - b, 36, 26, 8, '#3b4052', 3);
  rrect(ctx, -12, -139 - b, 28, 8, 3, INK, 0);
  glowEye(ctx, 2 + S(t) * 7, -135 - b, 4, '#ff3355');
  for (const d of [-1, 1]) {
    line(ctx, [d * 14, -145 - b, d * 30, -164 - b], INK, 6);
    line(ctx, [d * 14, -145 - b, d * 30, -164 - b], '#dfe4f2', 3);
    rrect(ctx, d * 58 - 23, -134 - b, 46, 38, 12, '#dfe4f2', 3.4);
    line(ctx, [d * 58 - 12, -120 - b, d * 58 + 12, -120 - b], '#ff3355', 4);
    rrect(ctx, d * 61 - 15, -96 - b + S(t, d) * 4, 30, 50, 8, '#454b60', 3);
    rrect(ctx, d * 61 - 11, -50 - b + S(t, d) * 4, 22, 18, 4, '#1d2130', 3);
    glowEye(ctx, d * 61, -34 - b + S(t, d) * 4, 6, '#43e9ff');
  }
}

function beast(ctx, t) {
  const b = S(t * 2) * 3;
  lock(ctx, -50, -62 + b, -100, -100 + S(t) * 10, 12, -14, '#7c1526', 3);
  for (const [x, o, c] of [[-40, 0, '#64101f'], [22, 2.5, '#64101f'], [-24, 3.2, '#8e1c2e'], [40, 5.6, '#8e1c2e']]) {
    const a = S(t, o) * 10;
    const l = Math.max(0, S(t, o + 1.5)) * 8;
    line(ctx, [x, -52, x + a * 0.4, -28, x + a, -6 - l], INK, 24);
    line(ctx, [x, -52, x + a * 0.4, -28, x + a, -6 - l], c, 18);
    ellipse(ctx, x + a + 3, -5 - l, 13, 8, c, 3);
    teeth(ctx, x + a, -2 - l, 16, 3, 6);
  }
  ellipse(ctx, -8, -64 + b, 55, 36, linear(ctx, 0, -100, 0, -30, [0, '#c4324a', 1, '#5e0f1f']), 3.4);
  for (let i = 0; i < 5; i++) {
    const x = -45 + i * 18;
    const h = 20 + (i === 2 ? 12 : 0);
    poly(ctx, [x - 9, -93 + b + Math.abs(i - 2) * 4, x - 2, -93 + b - h, x + 10, -95 + b + Math.abs(i - 2) * 4]);
    paint(ctx, '#e8dcc2', 2.6);
  }
  ellipse(ctx, 42, -72 + b, 33, 30, '#a6253a', 3.4);
  poly(ctx, [22, -95 + b, 44, -106 + b, 66, -92 + b, 60, -78 + b, 46, -84 + b, 28, -78 + b]);
  paint(ctx, '#e8dcc2', 2.8);
  for (const [x, d] of [[28, -1], [60, 1]]) lock(ctx, x, -96 + b, x + d * 24 + 6, -134 + b, 9, d * 16, '#f2e8d0', 2.8);
  glowEye(ctx, 38, -76 + b, 5.5, '#ffd21e');
  glowEye(ctx, 59, -76 + b, 5, '#ffd21e');
  rrect(ctx, 40, -66 + b, 38, 24, 10, '#8e1c2e', 3);
  ellipse(ctx, 76, -61 + b, 5, 4, INK, 0);
  ellipse(ctx, 60, -48 + b, 15, 6 + S(t) * 2, '#25050b', 2);
  teeth(ctx, 45, -54 + b, 30, 5, 8);
}

const M = (draw, w, h, extra = {}) => ({ draw, w, h, ...extra });
export const MONSTERS = {
  ghoul: M((c, t) => ghoul(c, t, '#8a55c9', '#4d2a78', '#ff3355'), 64, 64),
  ghoul_urban: M((c, t) => ghoul(c, t, '#7a7f99', '#43475e', '#ff5a36'), 64, 64),
  ghoul_dark: M((c, t) => ghoul(c, t, '#5c4a66', '#2c2134', '#ffb01e'), 64, 64),
  ghoul_future: M((c, t) => ghoul(c, t, '#3f8fb5', '#1d4a66', '#ff4fd8'), 64, 64),
  imp: M(imp, 72, 58),
  golem: M((c, t) => golem(c, t, '#6f6c7d', '#a5a2b5', '#ff8c2e'), 88, 78),
  golem_violet: M((c, t) => golem(c, t, '#49306e', '#7b56ad', '#ff6df2'), 88, 78),
  cultist: M(cultist, 66, 78),
  bomber: M(bomber, 60, 68),
  knight: M(knight, 92, 100),
  zombie: M(zombie, 66, 66),
  wraith: M(wraith, 70, 68, { rim: 'rgba(140,220,255,0.6)' }),
  drone: M(drone, 72, 56),
  turret: M(turret, 66, 62),
  wolf: M(wolf, 86, 66),
  shroom: M(shroom, 62, 58),
  boss_titan: M(titan, 184, 176, { frames: 8, res: 1.6 }),
  boss_reaper: M(reaper, 200, 188, { frames: 8, res: 1.6, rim: 'rgba(255,60,90,0.55)' }),
  boss_queen: M(voidQueen, 190, 184, { frames: 8, res: 1.6, rim: 'rgba(200,110,255,0.7)' }),
  boss_omega: M(omega, 184, 190, { frames: 8, res: 1.6, rim: 'rgba(80,230,255,0.55)' }),
  boss_beast: M(beast, 228, 168, { frames: 8, res: 1.6 }),
};
