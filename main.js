import '@fontsource/cormorant-garamond/latin-300.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/permanent-marker/latin-400.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import './style.css';
import { createUI } from './ui.js';
import { preload } from './assets.js';

export function mountGame(root) {
  let dispose = null;
  let dead = false;
  root.classList.add('app');
  // attend les polices (titres dessinés sur canvas) et les éventuelles spritesheets
  const fonts = document.fonts ? Promise.all([document.fonts.load('20px "Permanent Marker"'), document.fonts.load('700 16px "Barlow Condensed"')]).catch(() => {}) : Promise.resolve();
  Promise.all([fonts, preload()]).then(() => {
    if (!dead) dispose = createUI(root);
  });
  return () => {
    dead = true;
    dispose?.();
  };
}
