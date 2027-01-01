// Illustrations « splash art » des personnages (buste sur fond tagué).
import { makeCanvas, outlined, radial, lock, line, seeded } from '../util.js';
import { drawHero, LOOKS } from './hero.js';

const cache = {};

export function portrait(id) {
  if (cache[id]) return cache[id];
  const L = LOOKS[id];
  const W = 440, H = 300;
  const out = makeCanvas(W, H);
  const x = out.getContext('2d');
  x.fillStyle = radial(x, 220, 150, 280, [0, L.accent + '88', 0.5, '#1c1030', 1, '#08040f']);
  x.fillRect(0, 0, W, H);
  const r = seeded(id.length * 31 + id.charCodeAt(0));
  x.globalAlpha = 0.8;
  for (let i = 0; i < 11; i++) {
    const px = r() * W, py = r() * H;
    lock(x, px, py, px + 60 + r() * 90, py - 70 - r() * 90, 5 + r() * 9, 6, i % 3 === 0 ? L.accent : i % 3 === 1 ? '#0a0612' : '#e9e4f5', 0);
  }
  x.globalAlpha = 1;
  line(x, [340, 80, 332, 38, 358, 60, 374, 24, 388, 60, 416, 40, 404, 82], L.accent, 5);
  line(x, [338, 93, 410, 93], L.accent, 4);
  const art = makeCanvas(W, H);
  const a = art.getContext('2d');
  a.translate(216, 338);
  a.scale(3.35, 3.35);
  drawHero(a, L, { dir: 'down', anim: 'idle', t: 0.1 });
  x.drawImage(outlined(art, 5, L.rim), 0, 0);
  cache[id] = out;
  return out;
}
