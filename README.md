# Survivor Game — DREAM-E × BVL42

## 🎮 Jouer

**En ligne (GitHub Pages) : https://dream12-e.github.io/SURVIVOR-GAME/**

Le dépôt est publié via **Settings → Pages → Deploy from a branch** (`main`, dossier `/`).
Après chaque fusion/push sur `main`, GitHub Pages reconstruit le site en quelques minutes.

**En local :** ouvrez `index.html` directement dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000
# puis http://localhost:8000/
```

## Arborescence du site statique

```
index.html          page d'entrée
game.js             le jeu (bundle)
style.css           styles + polices
assets/             polices (.woff2, référencées par style.css)
sprites/heroes/     spritesheets des héros (.webp)
sprites/monsters/   spritesheets des monstres et boss (.webp)
sounds/             effets sonores (.wav)
.nojekyll           évite le traitement Jekyll par GitHub Pages
```

> Les autres fichiers `.js` à la racine sont les sources du projet ; le site
> servi par GitHub Pages n'utilise que `index.html` + `game.js` + `style.css`
> et les dossiers ci-dessus.
