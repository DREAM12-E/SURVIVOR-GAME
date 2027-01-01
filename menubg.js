// Arrière-plan animé du menu : toit de ville, lune violette, graffitis.
import { TAU, makeCanvas, poly, line, radial, linear, seeded, ellipse } from '../util.js';

let layers = null;
let key = '';

function build(w, h) {
  const r = seeded(42);
  const sky = makeCanvas(w, h);
  let x = sky.getContext('2d');
  x.fillStyle = linear(x, 0, 0, 0, h, [0, '#090516', 0.45, '#251048', 0.72, '#5a1c5e', 1, '#12081c']);
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    x.fillStyle = `rgba(255,240,255,${0.15 + r() * 0.6})`;
    x.fillRect(r() * w, r() * h * 0.55, r() * 2 + 0.5, r() * 2 + 0.5);
  }
  const m = Math.min(w, h) * 0.24;
  const mx = w * 0.5, my = h * 0.34;
  x.fillStyle = radial(x, mx, my, m * 2.6, [0, 'rgba(178,100,255,0.6)', 1, 'rgba(178,100,255,0)']);
  x.fillRect(0, 0, w, h);
  ellipse(x, mx, my, m, m, linear(x, mx - m, my - m, mx + m, my + m, [0, '#f3e4ff', 0.6, '#b98af0', 1, '#6b35b8']), 0);
  for (const [a, b, s] of [[-0.35, -0.2, 0.18], [0.3, 0.25, 0.24], [0.15, -0.45, 0.09], [-0.4, 0.35, 0.11]]) ellipse(x, mx + a * m, my + b * m, s * m, s * m, 'rgba(90,40,150,0.28)', 0);

  const skyline = (base, col, minH, maxH, win, alpha) => {
    const c = makeCanvas(w, h);
    const g = c.getContext('2d');
    let px = -20;
    while (px < w + 20) {
      const bw = 36 + r() * 70;
      const bh = minH + r() * (maxH - minH);
      g.fillStyle = col;
      g.fillRect(px, base - bh, bw, h);
      if (r() > 0.6) g.fillRect(px + bw * 0.45, base - bh - 24, 3, 24);
      for (let wy = base - bh + 10; wy < base - 8; wy += 15)
        for (let wx = px + 7; wx < px + bw - 10; wx += 12)
          if (r() < 0.22) {
            g.globalAlpha = alpha * (0.4 + r() * 0.6);
            g.fillStyle = win[Math.floor(r() * win.length)];
            g.fillRect(wx, wy, 5, 7);
            g.globalAlpha = 1;
          }
      px += bw + 3;
    }
    return c;
  };
  const far = skyline(h * 0.66, '#2a1250', h * 0.08, h * 0.27, ['#d59bff', '#ff7ab8'], 0.6);
  const near = skyline(h * 0.72, '#130a24', h * 0.04, h * 0.2, ['#ffd07a', '#7ae6ff'], 0.85);

  const fg = makeCanvas(w, h);
  x = fg.getContext('2d');
  const floor = h * 0.7;
  x.fillStyle = linear(x, 0, floor, 0, h, [0, '#2b1c40', 1, '#0b0614']);
  x.fillRect(0, floor, w, h - floor);
  line(x, [0, floor, w, floor], '#8d5bd0', 3);
  for (let i = -8; i <= 8; i++) line(x, [w / 2 + i * 60, floor, w / 2 + i * 190, h], 'rgba(170,120,255,0.1)', 2);
  for (let i = 1; i < 6; i++) line(x, [0, floor + i * i * 9, w, floor + i * i * 9], 'rgba(170,120,255,0.1)', 2);
  // murets tagués
  for (const side of w >= 700 ? [0, 1] : []) {
    const bw = Math.max(110, w * 0.2);
    const bx = side ? w - bw : 0;
    const by = floor - h * 0.11;
    poly(x, side ? [bx, by + 24, w, by - 16, w, floor + 30, bx, floor + 6] : [0, by - 16, bw, by + 24, bw, floor + 6, 0, floor + 30]);
    x.fillStyle = '#1b102e';
    x.fill();
    x.strokeStyle = '#06030c';
    x.lineWidth = 4;
    x.stroke();
    x.save();
    x.translate(bx + bw * 0.5, by + 40);
    x.rotate(side ? -0.14 : 0.14);
    x.textAlign = 'center';
    x.font = `${Math.min(46, bw * 0.24)}px "Permanent Marker", cursive`;
    x.fillStyle = side ? '#a24bff' : '#f2edff';
    x.fillText(side ? 'DREAM-E' : 'BVL42', 0, 18);
    const s = Math.min(1.5, bw / 120);
    line(x, [-20 * s, -18 * s, -24 * s, -40 * s, -10 * s, -28 * s, 0, -46 * s, 10 * s, -28 * s, 24 * s, -40 * s, 20 * s, -18 * s], side ? '#f2edff' : '#c3142f', 4);
    x.restore();
  }
  // plateforme lumineuse
  x.fillStyle = radial(x, w / 2, floor + h * 0.02, Math.min(w, 600) * 0.4, [0, 'rgba(176,90,255,0.45)', 1, 'rgba(176,90,255,0)']);
  x.fillRect(0, floor - 200, w, h);
  return { sky, far, near, fg, mx, my, m };
}

export function drawMenuBg(c, w, h, t) {
  const k = w + 'x' + h + (document.fonts?.check('20px "Permanent Marker"') ? 'f' : '');
  if (k !== key) {
    key = k;
    layers = build(w, h);
  }
  const { sky, far, near, fg, mx, my, m } = layers;
  c.drawImage(sky, 0, 0);
  c.strokeStyle = 'rgba(230,200,255,0.25)';
  c.lineWidth = 1.5;
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    c.ellipse(mx, my, m * (1.35 + i * 0.22), m * (0.32 + i * 0.07), -0.25, t * (0.3 + i * 0.2), t * (0.3 + i * 0.2) + 4);
    c.stroke();
  }
  c.drawImage(far, Math.sin(t * 0.12) * 8, 0);
  c.drawImage(near, Math.sin(t * 0.12 + 1) * 14, 0);
  c.drawImage(fg, 0, 0);
  for (let i = 0; i < 46; i++) {
    const x = ((i * 137.5 + Math.sin(t * 0.7 + i) * 30) % w + w) % w;
    const y = h - ((t * (14 + (i % 7) * 6) + i * 91) % h);
    c.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t + i));
    c.fillStyle = i % 5 === 0 ? '#ff5d8f' : i % 3 === 0 ? '#ffffff' : '#b978ff';
    c.beginPath();
    c.arc(x, y, 1 + (i % 3), 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
}
