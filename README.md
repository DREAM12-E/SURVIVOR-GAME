# Survivor Game — DREAM-E × BVL42

## 🎮 Jouer

**En ligne (GitHub Pages) : https://dream12-e.github.io/SURVIVOR-GAME/**

Le dépôt est publié via **Settings → Pages → Deploy from a branch** (`main`, dossier `/`).
Après chaque fusion/push sur `main`, GitHub Pages reconstruit le site en quelques minutes.

## 📲 Installer le jeu comme une application (Chrome)

Le jeu est une **PWA (Progressive Web App)** : il suffit de `manifest.json` +
`sw.js` + les icônes 192/512 pour que Chrome propose l'installation
**nativement dans le navigateur** — il n'y a aucun bouton dans le jeu.

1. Ouvrez https://dream12-e.github.io/SURVIVOR-GAME/ dans **Chrome**
   (ordinateur ou Android — GitHub Pages est en HTTPS, comme exigé).
2. Cliquez sur l'**icône d'installation** à droite de la barre d'adresse,
   ou dans le menu **⋮ → Installer l'application** (sur Android :
   **⋮ → Installer l'application** ou « Ajouter à l'écran d'accueil »).
3. Le raccourci « Survivor » apparaît alors sur le bureau / l'écran
   d'accueil et s'ouvre en plein écran, sans barre du navigateur —
   et le jeu reste jouable **hors ligne** grâce au service worker.

> Sur **iPhone/iPad (Safari)**, Chrome n'existe pas : utilisez
> **Partager → Sur l'écran d'accueil**. Firefox (ordinateur) :
> menu **⋮ → Ajouter à la page d'accueil / Installer**.

Si l'icône d'installation n'apparaît pas immédiatement après une mise à
jour du site, rechargez la page une fois : Chrome enregistre le nouveau
service worker à la visite suivante.

**En local :** ouvrez `index.html` directement dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000
# puis http://localhost:8000/
```

## 🦸 Personnages

10 héros dans la collection, dont **MꞤÐ** (chapeau cornu à lunettes, éclairs
jaune/cyan — arme Éclairs) et **K-CØE** (halo brisé, long manteau violet —
arme Croissant), tous deux exclusifs et offerts dès le départ.

Dans la collection, touchez un personnage : le portrait en haut de sa fiche
a désormais un **décor propre à chacun** (ciel, ville ou piliers, emblème
lumineux, nom en graffiti, et effets dédiés — orage et éclairs pour MꞤÐ,
fissures incandescentes pour ROOK Obsidienne, soleil couchant pour
NOVA Crépuscule…), aux couleurs du héros sélectionné. Pour MꞤÐ, le portrait
dessiné est remplacé par l'illustration envoyée (`portraits/mad.webp`) :
tout héros ayant un fichier `portraits/<personnage>.webp` (880×600) verra
cette image dans le cadre du haut, à la place du portrait généré.

## Arborescence du site statique

```
index.html          page d'entrée
game.js             le jeu (bundle)
style.css           styles + polices
assets/             polices (.woff2, référencées par style.css)
sprites/heroes/     spritesheets des héros (.webp)
sprites/monsters/   spritesheets des monstres et boss (.webp)
portraits/          illustrations envoyées pour le cadre du haut de la Collection (.webp)
sounds/             effets sonores (.wav)
manifest.json       manifeste PWA (installation Chrome : nom, icônes, affichage)
sw.js               service worker (requis pour l'installation + mode hors ligne)
icons/              icônes de l'application (192, 512, maskable, apple-touch)
.nojekyll           évite le traitement Jekyll par GitHub Pages
```

> Les autres fichiers `.js` à la racine sont les sources du projet ; le site
> servi par GitHub Pages n'utilise que `index.html` + `game.js` + `style.css`
> et les dossiers ci-dessus.
