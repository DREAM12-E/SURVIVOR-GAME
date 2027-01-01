export const TAU = Math.PI * 2;
export const INK = '#0b0812';

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const dist2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let factory = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
export const setCanvasFactory = (f) => (factory = f);
export const makeCanvas = (w, h) => factory(Math.ceil(w), Math.ceil(h));

/** Polygone à partir d'une liste [x,y,...] */
export function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

/** Remplit le chemin courant puis trace un contour encre */
export function paint(ctx, fill, lw = 2, stroke = INK) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function ellipse(ctx, x, y, rx, ry, fill, lw = 2, rot = 0, stroke = INK) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  paint(ctx, fill, lw, stroke);
}

export function rrect(ctx, x, y, w, h, r, fill, lw = 2, stroke = INK) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  paint(ctx, fill, lw, stroke);
}

export function line(ctx, pts, color, lw) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** Mèche / langue effilée */
export function lock(ctx, x0, y0, x1, y1, w, bend, fill, lw = 1.4) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = x0 + dx * 0.5 + nx * bend;
  const my = y0 + dy * 0.5 + ny * bend;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * w, y0 + ny * w);
  ctx.quadraticCurveTo(mx + nx * w * 0.7, my + ny * w * 0.7, x1, y1);
  ctx.quadraticCurveTo(mx - nx * w * 0.7, my - ny * w * 0.7, x0 - nx * w, y0 - ny * w);
  ctx.closePath();
  paint(ctx, fill, lw);
}

export function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
  return g;
}

export function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
  return g;
}

/** Silhouette colorée d'un canvas */
export function tint(src, color) {
  const c = makeCanvas(src.width, src.height);
  const x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Ajoute un contour épais (et un liseré lumineux optionnel) autour d'un dessin */
export function outlined(src, thickness = 3, rim = null) {
  const out = makeCanvas(src.width, src.height);
  const x = out.getContext('2d');
  const stamp = (img, r, n) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      x.drawImage(img, Math.cos(a) * r, Math.sin(a) * r);
    }
  };
  if (rim) stamp(tint(src, rim), thickness + 2.2, 16);
  stamp(tint(src, INK), thickness, 12);
  x.drawImage(src, 0, 0);
  return out;
}
