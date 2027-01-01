// Construction des spritesheets à partir des dessins vectoriels.
import { makeCanvas, outlined, tint } from '../util.js';
import { drawHero, LOOKS } from './hero.js';
import { MONSTERS } from './monsters.js';

export const HERO_CELL = { w: 192, h: 208, footX: 96, footY: 190, scale: 1.72 };
export const HERO_ROWS = {
  idle_down: [0, 4], idle_side: [1, 4], idle_up: [2, 4],
  run_down: [3, 6], run_side: [4, 6], run_up: [5, 6],
  attack_down: [6, 5], attack_side: [7, 5], attack_up: [8, 5],
  hit: [9, 1], death: [10, 1],
};

export function buildHeroSheet(id) {
  const look = LOOKS[id];
  const { w, h, footX, footY, scale } = HERO_CELL;
  const sheet = makeCanvas(w * 6, h * 11);
  const sx = sheet.getContext('2d');
  const cell = makeCanvas(w, h);
  const cx = cell.getContext('2d');
  for (const [key, [row, frames]] of Object.entries(HERO_ROWS)) {
    const [anim, dir = 'down'] = key.split('_');
    for (let f = 0; f < frames; f++) {
      cx.clearRect(0, 0, w, h);
      cx.save();
      cx.translate(footX, footY);
      cx.scale(scale, scale);
      const t = anim === 'attack' ? f / (frames - 1) : f / frames;
      drawHero(cx, look, { anim, dir, t });
      cx.restore();
      sx.drawImage(outlined(cell, 2.4, look.rim), f * w, row * h);
    }
  }
  return sheet;
}

export function buildMonsterSheet(id) {
  const m = MONSTERS[id];
  const frames = m.frames || 6;
  const s = m.res || 2;
  const w = m.w * s;
  const h = m.h * s;
  const sheet = makeCanvas(w * frames, h);
  const sx = sheet.getContext('2d');
  const cell = makeCanvas(w, h);
  const cx = cell.getContext('2d');
  for (let f = 0; f < frames; f++) {
    cx.clearRect(0, 0, w, h);
    cx.save();
    cx.translate(w / 2, h - 8 * s);
    cx.scale(s, s);
    m.draw(cx, f / frames);
    cx.restore();
    sx.drawImage(outlined(cell, 1.5 * s, m.rim), f * w, 0);
  }
  return { sheet, flash: tint(sheet, '#ffffff'), frames, w, h, s, footY: h - 8 * s };
}
