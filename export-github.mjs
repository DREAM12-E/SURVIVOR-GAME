// Génère le dossier github-pages/ (site 100 % statique) : node scripts/export-github.mjs
import fs from 'fs';
import path from 'path';
import * as esbuild from 'esbuild';
import { createCanvas } from '@napi-rs/canvas';
import { setCanvasFactory } from '../src/game/util.js';
import { buildHeroSheet, buildMonsterSheet } from '../src/game/art/sheets.js';
import { LOOKS } from '../src/game/art/hero.js';
import { MONSTERS } from '../src/game/art/monsters.js';
import { SFX, RATE } from '../src/game/sfx.js';

const out = 'github-pages';
fs.rmSync(out, { recursive: true, force: true });
for (const d of ['assets', 'sprites/heroes', 'sprites/monsters', 'sounds']) fs.mkdirSync(path.join(out, d), { recursive: true });

// 1. game.js + style.css + polices
await esbuild.build({
  stdin: { contents: "import { mountGame } from './src/game/main.js';\nmountGame(document.getElementById('game'));", resolveDir: '.', loader: 'js' },
  bundle: true,
  format: 'iife',
  target: 'es2020',
  outfile: `${out}/game.js`,
  assetNames: 'assets/[name]',
  loader: { '.woff': 'file', '.woff2': 'file' },
  charset: 'utf8',
});
fs.renameSync(`${out}/game.css`, `${out}/style.css`);

// 2. spritesheets WebP (transparence conservée)
setCanvasFactory(createCanvas);
for (const id of Object.keys(LOOKS)) fs.writeFileSync(`${out}/sprites/heroes/${id}.webp`, buildHeroSheet(id).toBuffer('image/webp', 94));
for (const id of Object.keys(MONSTERS)) fs.writeFileSync(`${out}/sprites/monsters/${id}.webp`, buildMonsterSheet(id).sheet.toBuffer('image/webp', 94));

// 3. sons WAV (PCM 16 bits mono)
for (const [name, make] of Object.entries(SFX)) {
  const data = make();
  const b = Buffer.alloc(44 + data.length * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + data.length * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24);
  b.writeUInt32LE(RATE * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  fs.writeFileSync(`${out}/sounds/${name}.wav`, b);
}

// 4. page
fs.writeFileSync(
  `${out}/index.html`,
  `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="theme-color" content="#07040d" />
    <title>Survivor Game — DREAM-E × BVL42</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <div id="game"></div>
    <script>window.__ASSET_DIR__ = './';</script>
    <script src="game.js"></script>
  </body>
</html>
`,
);
// évite le traitement Jekyll par GitHub Pages
fs.writeFileSync(`${out}/.nojekyll`, '');
fs.writeFileSync(`${out}/style.css`, fs.readFileSync(`${out}/style.css`, 'utf8') + '\n#game { width: 100%; height: 100%; }\n');
console.log('Export terminé dans', out);

fs.writeFileSync(
  `${out}/LISEZMOI.txt`,
  `SURVIVOR GAME — DREAM-E × BVL42

Site 100 % statique : copiez tout le contenu de ce dossier à la racine d'un dépôt GitHub,
puis, quand vous le souhaitez : Settings > Pages > Deploy from a branch.
Le fichier index.html peut aussi être ouvert directement sur l'ordinateur.

game.js, style.css : le jeu        sprites/ : spritesheets (remplaçables, même grille)
sounds/ : effets sonores           assets/ : polices
`,
);
