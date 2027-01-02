// Cache des ressources graphiques. En version GitHub (dossier sprites/), les images sont utilisées.
import { buildHeroSheet, buildMonsterSheet } from './art/sheets.js';
import { MONSTERS } from './art/monsters.js';
import { buildGround, buildProp, buildIcon } from './art/world.js';
import { LOOKS } from './art/hero.js';
import { portraitImages } from './art/portrait.js';
import { makeCanvas, radial, tint } from './util.js';

const cache = new Map();
const memo = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
};

export const heroSheet = (id) => memo('h:' + id, () => buildHeroSheet(id));
export const monster = (id) => memo('m:' + id, () => buildMonsterSheet(id));
export const ground = (id) => memo('g:' + id, () => buildGround(id));
export const prop = (id) => memo('p:' + id, () => buildProp(id));
export const icon = (id) => memo('i:' + id, () => buildIcon(id));
export const iconURL = (id) => memo('iu:' + id, () => icon(id).toDataURL());

export const glow = (color) =>
  memo('gl:' + color, () => {
    const c = makeCanvas(64, 64);
    const x = c.getContext('2d');
    x.fillStyle = radial(x, 32, 32, 32, [0, '#ffffff', 0.25, color, 1, 'rgba(0,0,0,0)']);
    x.fillRect(0, 0, 64, 64);
    return c;
  });

/** Charge les spritesheets locales si elles existent (sinon rendu par le code). */
export async function preload() {
  const dir = window.__ASSET_DIR__;
  if (dir === undefined) return;
  const load = (src) =>
    new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    });
  await Promise.all([
    ...Object.keys(LOOKS).map(async (id) => {
      const img = await load(`${dir}sprites/heroes/${id}.webp`);
      if (img) cache.set('h:' + id, img);
    }),
    ...Object.keys(LOOKS).map(async (id) => {
      const img = await load(`${dir}portraits/${id}.webp`);
      if (img) portraitImages.set(id, img);
    }),
    ...Object.keys(MONSTERS).map(async (id) => {
      const img = await load(`${dir}sprites/monsters/${id}.webp`);
      if (!img) return;
      const m = MONSTERS[id];
      const s = m.res || 2;
      const frames = m.frames || 6;
      // en file:// le canvas teinté reste dessinable, seule la lecture de pixels est bloquée
      cache.set('m:' + id, { sheet: img, flash: tint(img, '#ffffff'), frames, w: m.w * s, h: m.h * s, s, footY: m.h * s - 8 * s });
    }),
  ]);
}
