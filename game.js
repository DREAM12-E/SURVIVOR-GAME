(() => {
  // src/game/util.js
  var TAU = Math.PI * 2;
  var INK = "#0b0812";
  var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  var rand = (a = 1, b) => b === void 0 ? Math.random() * a : a + Math.random() * (b - a);
  var pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  var dist2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
  function seeded(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = s + 1831565813 >>> 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var factory = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  var makeCanvas = (w, h) => factory(Math.ceil(w), Math.ceil(h));
  function poly(ctx2, pts) {
    ctx2.beginPath();
    ctx2.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx2.lineTo(pts[i], pts[i + 1]);
    ctx2.closePath();
  }
  function paint(ctx2, fill, lw = 2, stroke = INK) {
    if (fill) {
      ctx2.fillStyle = fill;
      ctx2.fill();
    }
    if (lw > 0) {
      ctx2.lineWidth = lw;
      ctx2.strokeStyle = stroke;
      ctx2.lineJoin = "round";
      ctx2.lineCap = "round";
      ctx2.stroke();
    }
  }
  function ellipse(ctx2, x, y, rx, ry, fill, lw = 2, rot = 0, stroke = INK) {
    ctx2.beginPath();
    ctx2.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
    paint(ctx2, fill, lw, stroke);
  }
  function rrect(ctx2, x, y, w, h, r, fill, lw = 2, stroke = INK) {
    ctx2.beginPath();
    ctx2.roundRect(x, y, w, h, r);
    paint(ctx2, fill, lw, stroke);
  }
  function line(ctx2, pts, color, lw) {
    ctx2.beginPath();
    ctx2.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx2.lineTo(pts[i], pts[i + 1]);
    ctx2.strokeStyle = color;
    ctx2.lineWidth = lw;
    ctx2.lineCap = "round";
    ctx2.lineJoin = "round";
    ctx2.stroke();
  }
  function lock(ctx2, x0, y0, x1, y1, w, bend, fill, lw = 1.4) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const mx = x0 + dx * 0.5 + nx * bend;
    const my = y0 + dy * 0.5 + ny * bend;
    ctx2.beginPath();
    ctx2.moveTo(x0 + nx * w, y0 + ny * w);
    ctx2.quadraticCurveTo(mx + nx * w * 0.7, my + ny * w * 0.7, x1, y1);
    ctx2.quadraticCurveTo(mx - nx * w * 0.7, my - ny * w * 0.7, x0 - nx * w, y0 - ny * w);
    ctx2.closePath();
    paint(ctx2, fill, lw);
  }
  function radial(ctx2, x, y, r, stops) {
    const g = ctx2.createRadialGradient(x, y, 0, x, y, r);
    for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  }
  function linear(ctx2, x0, y0, x1, y1, stops) {
    const g = ctx2.createLinearGradient(x0, y0, x1, y1);
    for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  }
  function tint(src, color) {
    const c = makeCanvas(src.width, src.height);
    const x = c.getContext("2d");
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  function outlined(src, thickness = 3, rim = null) {
    const out = makeCanvas(src.width, src.height);
    const x = out.getContext("2d");
    const stamp = (img2, r, n) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU;
        x.drawImage(img2, Math.cos(a) * r, Math.sin(a) * r);
      }
    };
    if (rim) stamp(tint(src, rim), thickness + 2.2, 16);
    stamp(tint(src, INK), thickness, 12);
    x.drawImage(src, 0, 0);
    return out;
  }

  // src/game/data.js
  var ROSTER = [
    { id: "bvl42", name: "BVL42", type: "exclusive", price: 0, weapon: "slash", color: "#dfe9ff", hp: 110, speed: 190, dmg: 1.1, cd: 1, desc: "Regard bleu, mèches rouges et blanches. Lames de lune blanches.", perk: "+10 % dégâts · +10 PV" },
    { id: "dreame", name: "DREAM-E", type: "exclusive", price: 0, weapon: "slash", color: "#b46bff", hp: 100, speed: 198, dmg: 1, cd: 0.9, desc: "Le roi à la couronne violette. Croissants d’énergie violette.", perk: "-10 % recharge · +4 % vitesse" },
    { id: "kai", name: "KAI", type: "base", price: 0, weapon: "bolt", color: "#ffd35a", hp: 100, speed: 196, dmg: 1, cd: 1, desc: "Coureur des toits, toujours un casque sur les oreilles.", perk: "Polyvalent" },
    { id: "nova", name: "NOVA", type: "base", price: 600, weapon: "lightning", color: "#6fe6ff", hp: 85, speed: 208, dmg: 1.12, cd: 0.95, desc: "Manipule la foudre depuis la cité haute.", perk: "+12 % dégâts · fragile" },
    { id: "rook", name: "ROOK", type: "base", price: 1400, weapon: "wave", color: "#ffcf5a", hp: 150, speed: 172, dmg: 1, cd: 1, desc: "Gardien en armure. Chaque pas fait trembler le sol.", perk: "+50 PV · lent" },
    { id: "kai_neon", name: "KAI Néon", type: "skin", price: 900, weapon: "ricochet", color: "#3dffd0", hp: 100, speed: 200, dmg: 1.02, cd: 0.98, desc: "Tenue fluo des nuits de la ville.", perk: "Démarre avec le Disque rebondissant" },
    { id: "nova_dusk", name: "NOVA Crépuscule", type: "skin", price: 1800, weapon: "laser", color: "#ff9a6b", hp: 95, speed: 205, dmg: 1.12, cd: 0.95, desc: "Les couleurs du dernier soleil.", perk: "Démarre avec le Rayon laser" },
    { id: "rook_obsidian", name: "ROOK Obsidienne", type: "skin", price: 2800, weapon: "blade", color: "#ff5a5a", hp: 160, speed: 178, dmg: 1.08, cd: 1, desc: "Armure forgée dans la pierre noire.", perk: "Démarre avec les Lames orbitales" },
    { id: "mad", name: "MꞤÐ", type: "exclusive", price: 0, weapon: "lightning", color: "#22d0e0", hp: 95, speed: 212, dmg: 1.12, cd: 0.95, desc: "Chasseur de tempêtes au chapeau cornu. Griffes d’éclairs jaune et cyan.", perk: "+12 % dégâts · très rapide" },
    { id: "kcoe", name: "K-CØE", type: "exclusive", price: 0, weapon: "slash", color: "#a855f7", hp: 105, speed: 192, dmg: 1.08, cd: 0.88, desc: "Fantôme violet au halo brisé. Croissants de vide pourpre.", perk: "-12 % recharge · +8 % dégâts" }
  ];
  var rosterById = Object.fromEntries(ROSTER.map((r) => [r.id, r]));
  var MAX_LVL = 5;
  var WEAPONS = {
    slash: { name: "Croissant", evo: "Lune Royale", req: "heart", cd: 0.95, dmg: 24, desc: "Un arc tranchant balaie devant toi.", evoDesc: "Quadruple croissant géant qui soigne." },
    blade: { name: "Lames orbitales", evo: "Couronne de Lames", req: "area", cd: 4.6, dmg: 13, desc: "Des épées tournent autour de toi.", evoDesc: "Anneau permanent de lames dorées." },
    bolt: { name: "Traits d’énergie", evo: "Salve Spectrale", req: "haste", cd: 1, dmg: 16, desc: "Projectiles vers les ennemis proches.", evoDesc: "Torrent de traits perforants." },
    lightning: { name: "Éclairs", evo: "Tempête Divine", req: "power", cd: 2.1, dmg: 32, desc: "La foudre frappe des ennemis au hasard.", evoDesc: "Éclairs en chaîne dévastateurs." },
    bomb: { name: "Grenades", evo: "Supernova", req: "armor", cd: 2.4, dmg: 34, desc: "Lance des grenades explosives.", evoDesc: "Explosions géantes à fragmentation." },
    orb: { name: "Sphère d’énergie", evo: "Trou Noir", req: "magnet", cd: 3.4, dmg: 11, desc: "Sphère lente qui traverse tout.", evoDesc: "Aspire et broie les ennemis." },
    laser: { name: "Rayon laser", evo: "Rayon Prisme", req: "lens", cd: 3, dmg: 28, desc: "Un faisceau transperce la horde.", evoDesc: "Six faisceaux arc-en-ciel rotatifs." },
    wave: { name: "Onde de choc", evo: "Séisme", req: "boots", cd: 3.6, dmg: 24, desc: "Une onde repousse les ennemis.", evoDesc: "Triple onde qui étourdit." },
    ricochet: { name: "Disque rebond", evo: "Comète Infinie", req: "multi", cd: 2.2, dmg: 17, desc: "Un disque rebondit d’ennemi en ennemi.", evoDesc: "Comètes qui rebondissent sans fin." }
  };
  var PASSIVES = {
    power: { name: "Poing de fer", desc: "+12 % de dégâts" },
    haste: { name: "Chrono", desc: "-8 % de temps de recharge" },
    multi: { name: "Multiplicateur", desc: "+1 projectile aux niveaux 2 et 4, +4 % dégâts", max: 5 },
    area: { name: "Amplificateur", desc: "+12 % portée et zone d’effet" },
    boots: { name: "Baskets", desc: "+8 % vitesse de déplacement" },
    heart: { name: "Cœur vaillant", desc: "+20 PV max et régénération" },
    magnet: { name: "Aimant", desc: "+35 % distance de ramassage" },
    armor: { name: "Bouclier", desc: "-8 % de dégâts subis" },
    lens: { name: "Lentille", desc: "+12 % vitesse et durée des tirs" }
  };
  var META = {
    might: { name: "Puissance", icon: "power", desc: "+5 % dégâts", max: 10, cost: 80 },
    vitality: { name: "Vitalité", icon: "heart", desc: "+10 PV max", max: 10, cost: 70 },
    agility: { name: "Agilité", icon: "boots", desc: "+3 % vitesse", max: 6, cost: 100 },
    guard: { name: "Garde", icon: "armor", desc: "-4 % dégâts subis", max: 6, cost: 120 },
    rhythm: { name: "Cadence", icon: "haste", desc: "-3 % recharge", max: 6, cost: 130 },
    reach: { name: "Attraction", icon: "magnet", desc: "+15 % ramassage", max: 5, cost: 60 },
    greed: { name: "Fortune", icon: "coin", desc: "+10 % pièces", max: 8, cost: 90 },
    wisdom: { name: "Sagesse", icon: "gem2", desc: "+6 % expérience", max: 6, cost: 110 },
    revive: { name: "Seconde chance", icon: "potion", desc: "Ressuscite une fois par partie", max: 1, cost: 1200 }
  };
  var metaCost = (id, lvl) => Math.round(META[id].cost * (1 + lvl * 0.75));
  var ENEMY_TYPES = {
    grunt: { hp: 18, speed: 58, dmg: 6, xp: 1, r: 15, ai: "chase" },
    fast: { hp: 10, speed: 122, dmg: 5, xp: 1, r: 12, ai: "swarm" },
    tank: { hp: 95, speed: 40, dmg: 16, xp: 4, r: 25, ai: "chase" },
    ranged: { hp: 30, speed: 55, dmg: 10, xp: 3, r: 15, ai: "ranged" },
    bomber: { hp: 22, speed: 92, dmg: 24, xp: 2, r: 15, ai: "bomber" },
    elite: { hp: 520, speed: 66, dmg: 22, xp: 30, r: 30, ai: "elite" }
  };
  var ARENAS = [
    {
      id: "urban",
      name: "Quartier Graffiti",
      sub: "Arène urbaine",
      accent: "#ffb63b",
      fog: "rgba(20,14,40,0.45)",
      particle: "#ffd08a",
      props: ["barrel", "crates", "lamp", "barrier"],
      boss: "boss_titan",
      bossName: "LE TITAN DE BÉTON",
      enemies: { grunt: "ghoul_urban", fast: "imp", tank: "golem", ranged: "cultist", bomber: "bomber", elite: "knight", extra: "zombie" },
      mult: 1
    },
    {
      id: "dark",
      name: "Terres Mortes",
      sub: "Terrain sombre",
      accent: "#ff5a4a",
      fog: "rgba(12,2,8,0.6)",
      particle: "#ff7a45",
      props: ["deadtree", "tomb", "skulls", "rock"],
      boss: "boss_reaper",
      bossName: "LE FAUCHEUR",
      enemies: { grunt: "ghoul_dark", fast: "imp", tank: "golem", ranged: "cultist", bomber: "bomber", elite: "knight", extra: "wraith" },
      mult: 1.3
    },
    {
      id: "violet",
      name: "Sanctuaire Violet",
      sub: "Zone mystérieuse",
      accent: "#c06bff",
      fog: "rgba(30,0,60,0.5)",
      particle: "#d59bff",
      props: ["crystals", "obelisk", "brazier", "pillar"],
      boss: "boss_queen",
      bossName: "LA REINE DU VIDE",
      enemies: { grunt: "ghoul", fast: "imp", tank: "golem_violet", ranged: "cultist", bomber: "bomber", elite: "knight", extra: "wraith" },
      mult: 1.65
    },
    {
      id: "future",
      name: "Station Néon",
      sub: "Arène futuriste",
      accent: "#3ee8ff",
      fog: "rgba(0,10,35,0.45)",
      particle: "#7ff3ff",
      props: ["pylon", "console", "container", "battery"],
      boss: "boss_omega",
      bossName: "OMÉGA-42",
      enemies: { grunt: "ghoul_future", fast: "drone", tank: "golem", ranged: "turret", bomber: "bomber", elite: "knight", extra: "drone" },
      mult: 2.05
    },
    {
      id: "nature",
      name: "Forêt Ancienne",
      sub: "Environnement naturel",
      accent: "#8fe06a",
      fog: "rgba(5,30,20,0.4)",
      particle: "#eaff9a",
      props: ["tree", "bush", "boulder", "stump", "mushrooms", "tree"],
      boss: "boss_beast",
      bossName: "LA BÊTE ANCIENNE",
      enemies: { grunt: "shroom", fast: "wolf", tank: "golem", ranged: "cultist", bomber: "bomber", elite: "knight", extra: "wolf" },
      mult: 2.5
    }
  ];
  var BOSS_NAMES = Object.fromEntries(ARENAS.map((a) => [a.boss, a.bossName]));
  var RUN_LENGTH = 480;
  var UNLOCK_TIME = 240;

  // src/game/art/hero.js
  var LOOKS = {
    bvl42: {
      skin: "#e9b993",
      skinShade: "#c68f6e",
      hair: "#17141d",
      hairHi: "#3b3547",
      streak: "#eeeaf6",
      streak2: "#c3142f",
      top: "#17151d",
      topHi: "#2d2937",
      graffiti: "#f1eff8",
      pants: "#1a1820",
      pantsMark: "#eeeaf6",
      shoe: "#f1eff8",
      shoeDark: "#17151d",
      eye: "#7fd4ff",
      mask: true,
      style: "wild",
      rim: "#cfc9dd",
      accent: "#ffffff"
    },
    dreame: {
      skin: "#f6f0fa",
      skinShade: "#cfc0e6",
      hair: "#181022",
      hairHi: "#35244d",
      streak: "#8a2be8",
      streak2: "#b56bff",
      top: "#15111d",
      topHi: "#2c2240",
      graffiti: "#f4f0ff",
      pants: "#17131f",
      pantsMark: "#e9e2ff",
      shoe: "#eee8fb",
      shoeDark: "#15111d",
      eye: null,
      crown: "#a24bff",
      style: "volume",
      rim: "#a95cff",
      accent: "#a24bff"
    },
    kai: {
      skin: "#f3c29b",
      skinShade: "#d4946e",
      hair: "#e8762b",
      hairHi: "#ffad52",
      streak: "#ffbf5c",
      streak2: "#c4521a",
      top: "#24467e",
      topHi: "#3565ad",
      graffiti: "#ffd35a",
      pants: "#2b2f3f",
      pantsMark: "#48506a",
      shoe: "#f4f4f4",
      shoeDark: "#d2433a",
      eye: "#5a2f17",
      style: "short",
      headphones: "#ffd35a",
      rim: "#ffd7a8",
      accent: "#ffd35a"
    },
    nova: {
      skin: "#f8d3bd",
      skinShade: "#d9a38f",
      hair: "#9ee8ee",
      hairHi: "#e1fdff",
      streak: "#55bfe0",
      streak2: "#ffffff",
      top: "#b9c2d6",
      topHi: "#eef2fb",
      graffiti: "#2fd6ff",
      pants: "#252a3c",
      pantsMark: "#2fd6ff",
      shoe: "#dfe6f5",
      shoeDark: "#2fd6ff",
      eye: "#1689c9",
      style: "long",
      rim: "#bdf6ff",
      accent: "#2fd6ff"
    },
    rook: {
      skin: "#d49a72",
      skinShade: "#ac7353",
      hair: "#5a3420",
      hairHi: "#86532f",
      streak: "#7a4a2c",
      streak2: "#3d2114",
      top: "#b9852f",
      topHi: "#edbf5d",
      graffiti: "#fff0bd",
      pants: "#463528",
      pantsMark: "#b9852f",
      shoe: "#8a6227",
      shoeDark: "#3c2a17",
      eye: "#2c1a10",
      style: "short",
      scarf: "#c5302d",
      armor: true,
      rim: "#ffe2a0",
      accent: "#ffcf5a"
    },
    mad: {
      skin: "#d7e8e4",
      skinShade: "#a8c8c2",
      hair: "#7d8db3",
      hairHi: "#aab8d9",
      streak: "#19d3e6",
      streak2: "#ffd23b",
      top: "#131a2e",
      topHi: "#263254",
      graffiti: "#ffd23b",
      pants: "#10141f",
      pantsMark: "#19d3e6",
      shoe: "#e8f2f5",
      shoeDark: "#19d3e6",
      eye: "#ffd23b",
      hat: "wide",
      style: "wild",
      rim: "#ffe45e",
      accent: "#19d3e6"
    },
    kcoe: {
      skin: "#ece5fb",
      skinShade: "#c3b4e6",
      hair: "#8d6fd6",
      hairHi: "#c4aef5",
      streak: "#e9e2ff",
      streak2: "#6d28d9",
      top: "#d9d0ee",
      topHi: "#f2edff",
      graffiti: "#6d28d9",
      pants: "#2a1e40",
      pantsMark: "#a78bfa",
      shoe: "#241735",
      shoeDark: "#8b5cf6",
      eye: "#7c3aed",
      halo: "#9a5cff",
      collar: true,
      style: "long",
      rim: "#c4aef5",
      accent: "#8b3dff"
    }
  };
  LOOKS.kai_neon = { ...LOOKS.kai, hair: "#ec3f93", hairHi: "#ff86c2", streak: "#ff9fd0", streak2: "#a81c66", top: "#191c2c", topHi: "#2c3252", graffiti: "#3dffd0", headphones: "#3dffd0", shoeDark: "#3dffd0", rim: "#8dffe6", accent: "#3dffd0" };
  LOOKS.nova_dusk = { ...LOOKS.nova, hair: "#ff8f8f", hairHi: "#ffd0c4", streak: "#e0527a", streak2: "#ffe3d6", top: "#3a2348", topHi: "#5d3a73", graffiti: "#ff9a6b", pantsMark: "#ff9a6b", shoeDark: "#ff9a6b", eye: "#a8325a", rim: "#ffc2ae", accent: "#ff9a6b" };
  LOOKS.rook_obsidian = { ...LOOKS.rook, hair: "#d8d8e0", hairHi: "#ffffff", streak: "#b6b6c4", streak2: "#8b8b9c", top: "#2a2833", topHi: "#4b4759", graffiti: "#ff4b4b", pantsMark: "#ff4b4b", scarf: "#6e2bd6", shoe: "#3d3a4a", rim: "#ff9a9a", accent: "#ff4b4b" };
  var HEAD_Y = -50;
  function spikes(ctx2, cx, cy, rx, ry, list, fill) {
    const pt = (deg, k) => [cx + Math.cos(deg * Math.PI / 180) * rx * k, cy + Math.sin(deg * Math.PI / 180) * ry * k];
    ctx2.beginPath();
    for (let i = 0; i < list.length; i++) {
      const [deg, len, bend] = list[i];
      const prev = list[(i - 1 + list.length) % list.length][0];
      const next = list[(i + 1) % list.length][0];
      const d1 = (deg - prev + 360) % 360 / 2;
      const d2 = (next - deg + 360) % 360 / 2;
      const a = pt(deg - d1, 0.93);
      const b = pt(deg + d2, 0.93);
      const tip = pt(deg + bend, len);
      if (i === 0) ctx2.moveTo(a[0], a[1]);
      const c1 = pt(deg - d1 * 0.2 + bend * 0.3, (len + 1) * 0.52);
      const c2 = pt(deg + d2 * 0.45 + bend * 0.5, (len + 1) * 0.5);
      ctx2.quadraticCurveTo(c1[0], c1[1], tip[0], tip[1]);
      ctx2.quadraticCurveTo(c2[0], c2[1], b[0], b[1]);
    }
    ctx2.closePath();
    paint(ctx2, fill, 2.2);
  }
  var STYLES = {
    wild: [[180, 1.34, -14], [210, 1.42, 10], [238, 1.28, 12], [262, 1.52, 16], [292, 1.3, 12], [320, 1.46, 10], [350, 1.34, 16], [18, 1.24, 14], [48, 1.04, 6], [90, 0.9, 0], [132, 1.04, -6], [158, 1.26, -14]],
    volume: [[180, 1.46, -12], [207, 1.5, 12], [236, 1.42, 16], [266, 1.5, 12], [296, 1.46, 14], [326, 1.5, 14], [356, 1.46, 16], [24, 1.36, 14], [54, 1.18, 10], [90, 0.92, 0], [126, 1.18, -10], [154, 1.38, -14]],
    short: [[180, 1.12, -8], [212, 1.2, 8], [244, 1.22, 14], [276, 1.34, 14], [308, 1.22, 14], [340, 1.18, 12], [15, 1.08, 8], [55, 0.95, 0], [90, 0.9, 0], [125, 0.95, 0], [162, 1.1, -8]],
    long: [[185, 1.14, -6], [220, 1.14, 6], [260, 1.2, 10], [300, 1.18, 8], [340, 1.14, 8], [20, 1.16, 6], [50, 1.6, 6], [75, 1.3, 2], [105, 1.3, -2], [130, 1.6, -6], [162, 1.16, -6]]
  };
  function graffitiTorso(ctx2, L, x) {
    const c = L.graffiti;
    line(ctx2, [x - 8, -26, x - 4, -19, x - 1, -25, x + 2, -18], c, 1.5);
    line(ctx2, [x + 5, -27, x + 9, -22, x + 4, -20], c, 1.3);
    line(ctx2, [x - 7, -15, x - 2, -17, x + 1, -14, x + 7, -17], c, 1.2);
  }
  function leg(ctx2, L, x, lift, swing) {
    ctx2.save();
    ctx2.translate(x, -15);
    ctx2.rotate(swing);
    const h = 13 - lift;
    rrect(ctx2, -5, -1, 10, h, 3.5, L.pants, 2);
    line(ctx2, [-3, 2, 2, h * 0.5, -2, h - 4], L.pantsMark, 1.6);
    ctx2.beginPath();
    ctx2.roundRect(-6, h - 3, 12.5, 7.5, [4, 4, 3, 3]);
    paint(ctx2, L.shoe, 2);
    ctx2.fillStyle = L.shoeDark;
    ctx2.fillRect(-4.5, h + 1.6, 9.5, 2);
    ctx2.restore();
  }
  function arm(ctx2, L, sx, sy, angle, len = 15) {
    ctx2.save();
    ctx2.translate(sx, sy);
    ctx2.rotate(angle);
    rrect(ctx2, -4.4, -2, 8.8, len, 4, L.top, 2);
    line(ctx2, [-2, 3, 2, 6, -1, 9], L.graffiti, 1.2);
    ellipse(ctx2, 0, len + 1, 4, 4, L.skin, 1.8);
    ctx2.restore();
  }
  function torso(ctx2, L, w, back, side) {
    ctx2.beginPath();
    ctx2.moveTo(-w, -30);
    ctx2.quadraticCurveTo(0, -35, w, -30);
    ctx2.lineTo(w + 2, -13);
    ctx2.quadraticCurveTo(0, -9, -w - 2, -13);
    ctx2.closePath();
    paint(ctx2, linear(ctx2, -w, -30, w, -12, [0, L.topHi, 0.55, L.top]), 2.2);
    if (L.armor) {
      ellipse(ctx2, -w, -27, 6, 5.5, L.topHi, 2);
      ellipse(ctx2, w, -27, 6, 5.5, L.topHi, 2);
      line(ctx2, [-w + 2, -17, w - 2, -17], L.graffiti, 2);
      if (!back && !side) poly(ctx2, [0, -28, 5, -22, 0, -15, -5, -22]), paint(ctx2, "#ffe9a6", 1.5);
    } else if (back) {
      line(ctx2, [-7, -17, -8, -25, -3, -21, 0, -27, 3, -21, 8, -25, 7, -17, -7, -17], L.graffiti, 1.6);
    } else {
      graffitiTorso(ctx2, L, side ? -1 : 0);
      if (!side && !L.mask) line(ctx2, [0, -31, 0, -13], INK, 1.4);
    }
  }
  function crown(ctx2, x, y, color, s = 1) {
    ctx2.save();
    ctx2.translate(x, y);
    ctx2.scale(s, s);
    ctx2.rotate(-0.12);
    const pts = [-11, 5, -13, -8, -5, -1, 0, -11, 5, -1, 13, -8, 11, 5];
    poly(ctx2, pts);
    ctx2.strokeStyle = INK;
    ctx2.lineWidth = 6.5;
    ctx2.lineJoin = "round";
    ctx2.stroke();
    ctx2.strokeStyle = color;
    ctx2.lineWidth = 3.4;
    ctx2.stroke();
    ctx2.strokeStyle = "#efe0ff";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    line(ctx2, [-9, 9, 10, 8], color, 2.2);
    ctx2.restore();
  }
  function eyes(ctx2, L, dir, hit, dead) {
    const list = dir === "side" ? [9] : [-8, 8];
    for (const ex of list) {
      const ey = HEAD_Y + 2;
      if (dead) {
        line(ctx2, [ex - 3, ey - 3, ex + 3, ey + 3], INK, 2);
        line(ctx2, [ex + 3, ey - 3, ex - 3, ey + 3], INK, 2);
        continue;
      }
      if (hit) {
        const s = ex < 0 ? 1 : -1;
        line(ctx2, [ex - 3 * s, ey - 3, ex + 2 * s, ey, ex - 3 * s, ey + 3], INK, 2);
        continue;
      }
      if (!L.eye) continue;
      const slant = ex < 0 ? 1 : -1;
      if (L.mask) {
        ctx2.save();
        ctx2.shadowColor = L.eye;
        ctx2.shadowBlur = 9;
        poly(ctx2, [ex - 5, ey - 1.5 - slant * 1.5, ex + 5, ey - 1.5 + slant * 1.5, ex + 3, ey + 3.4, ex - 3, ey + 3.4]);
        ctx2.fillStyle = L.eye;
        ctx2.fill();
        ctx2.restore();
        ellipse(ctx2, ex, ey + 0.8, 1.6, 1.8, "#ffffff", 0);
        line(ctx2, [ex - 6, ey - 2.6 - slant * 2, ex + 6, ey - 2.6 + slant * 2], INK, 2.2);
      } else {
        ellipse(ctx2, ex, ey + 1, 3.4, 4.4, "#fff", 1.2);
        ellipse(ctx2, ex + (dir === "side" ? 1 : 0), ey + 1.5, 2.5, 3.5, L.eye, 0);
        ellipse(ctx2, ex - 0.8, ey - 0.3, 1.1, 1.3, "#fff", 0);
        line(ctx2, [ex - 4.5, ey - 4.2, ex + 4.5, ey - 4.6], INK, 2);
      }
    }
  }
  function maskCollar(ctx2, L, dir) {
    if (dir === "down") {
      poly(ctx2, [-21, -44, -9, -41, 0, -43.5, 9, -41, 21, -44, 17, -26, 0, -22, -17, -26]);
    } else if (dir === "side") {
      poly(ctx2, [-16, -41, 4, -42, 23, -45, 19, -29, 6, -25, -14, -28]);
    } else {
      poly(ctx2, [-20, -40, 0, -36, 20, -40, 17, -26, 0, -23, -17, -26]);
    }
    paint(ctx2, linear(ctx2, 0, -44, 0, -24, [0, L.topHi, 0.6, L.top]), 2.2);
    const o = dir === "side" ? 6 : 0;
    for (let i = -2; i <= 2; i++) {
      const x = i * 6.4 + o;
      poly(ctx2, [x - 2.4, -38, x + 2.4, -38, x + (i % 2 ? 1 : -0.5), -29 + Math.abs(i)]);
      ctx2.fillStyle = L.graffiti;
      ctx2.fill();
    }
  }
  function headShape(ctx2, L, dir) {
    ctx2.beginPath();
    if (dir === "side") {
      ctx2.moveTo(-17, -55);
      ctx2.bezierCurveTo(-18, -74, 19, -74, 18, -54);
      ctx2.quadraticCurveTo(22, -47, 18, -43);
      ctx2.bezierCurveTo(16, -31, -16, -31, -17, -46);
    } else {
      ctx2.moveTo(-19, -54);
      ctx2.bezierCurveTo(-19, -76, 19, -76, 19, -54);
      ctx2.bezierCurveTo(20, -28, -20, -28, -19, -54);
    }
    ctx2.closePath();
    paint(ctx2, L.skin, 2.2);
  }
  function backHair(ctx2, L, dir, sway) {
    const list = STYLES[L.style];
    const vol = L.style === "volume";
    const ox = dir === "side" ? -4 : 0;
    spikes(ctx2, ox + sway * 0.6, HEAD_Y - 9, vol ? 23 : 21.5, vol ? 21 : 20, list, L.hair);
    if (L.style === "long") {
      lock(ctx2, ox - 17, -52, ox - 25 - sway * 2, -16, 6, -5, L.hair, 2);
      if (dir !== "side") lock(ctx2, 17, -52, 25 - sway * 2, -16, 6, 5, L.hair, 2);
    }
    lock(ctx2, ox - 10, -68, ox - 27 + sway, -64, 3.6, 4, L.streak, 1);
    lock(ctx2, ox + 8, -71, ox + 24 + sway, -76, 3.4, 4, L.streak, 1);
    if (L.style === "volume" || L.style === "long") {
      lock(ctx2, ox - 2, -73, ox - 10 + sway, -86, 3, -3, L.streak2, 1);
      lock(ctx2, ox + 14, -60, ox + 31, -51, 3, -3, L.streak, 1);
      lock(ctx2, ox - 14, -58, ox - 30, -48, 3, 3, L.streak, 1);
    }
  }
  function frontHair(ctx2, L, dir, sway) {
    const long = L.style === "short" ? 0.75 : 1;
    const cover = L.style === "volume";
    const H = HEAD_Y;
    ctx2.beginPath();
    if (dir === "side") {
      ctx2.moveTo(-19, H + 2);
      ctx2.bezierCurveTo(-24, H - 30, 20, H - 34, 21, H - 10);
      ctx2.quadraticCurveTo(6, H - 16, -6, H - 9);
      ctx2.quadraticCurveTo(-8, H + 4, -14, H + 9);
    } else {
      ctx2.moveTo(-21, H - 2);
      ctx2.bezierCurveTo(-24, H - 32, 24, H - 32, 21, H - 2);
      ctx2.quadraticCurveTo(12, H - 16, 0, H - 14);
      ctx2.quadraticCurveTo(-12, H - 16, -21, H - 2);
    }
    ctx2.closePath();
    paint(ctx2, L.hair, 2);
    const s = sway;
    const bangs = dir === "side" ? [[-2, -19, -13 + s, 2, 5, -4], [3, -19, 4 + s, cover ? 3 : -5, 5.4, -3], [9, -17, 17 + s, cover ? 1 : -6, 4.6, -3], [-9, -15, -19, 11, 4.6, 3]] : [[-10, -19, -21 + s, 4, 5.6, 4], [-4, -20, -10 + s, cover ? 5 : -4, 5.8, 4], [3, -21, -1 + s, cover ? 7 : -1, 5.4, -2], [6, -20, 11 + s, cover ? 4 : -5, 5.8, -4], [11, -18, 21 + s, 3, 5.4, -4]];
    bangs.forEach(([x0, y0, x1, y1, w, b], i) => {
      lock(ctx2, x0, H + y0, x1, H + y1 * long, w, b, L.hair, 1.5);
      let col = null;
      if (L.style === "wild") col = i === 1 ? L.streak : i === 3 ? L.streak2 : null;
      else if (i === 1 || i === 3) col = i === 1 ? L.streak : L.streak2;
      if (col) lock(ctx2, x0 + 1, H + y0 + 2, x0 + (x1 - x0) * 0.82, H + (y0 + (y1 * long - y0) * 0.82), w * 0.48, b, col, 0.6);
    });
    if (L.style === "wild") {
      const o = dir === "side" ? 4 : 0;
      lock(ctx2, o - 15, H - 20, o - 9, H - 3, 2.6, 2, L.streak2, 0.8);
      lock(ctx2, o - 7, H - 15, o - 17, H - 8, 1.8, -1, L.streak2, 0.8);
      lock(ctx2, o + 2, H - 23, o + 16, H - 9, 2.8, -4, L.streak, 0.8);
    }
    line(ctx2, [-13, H - 22, -5, H - 27, 4, H - 27.5], L.hairHi, 2.4);
    line(ctx2, [9, H - 25.5, 13, H - 22], L.hairHi, 2);
    lock(ctx2, 1, H - 27, 10 + s * 1.5, H - 40, 2.6, -6, L.hair, 1.4);
  }
  function fullBackHair(ctx2, L, sway) {
    const H = HEAD_Y;
    spikes(ctx2, sway * 0.5, H - 6, 21, 20, STYLES[L.style], L.hair);
    if (L.style === "long") {
      for (const [x, x1, y1] of [[-12, -20, -14], [0, 0, -10], [12, 20, -14]]) lock(ctx2, x, H - 4, x1 - sway * 2, y1, 8.5, 0, L.hair, 1.8);
      lock(ctx2, -4, H - 12, -8, -18, 2.4, -3, L.streak, 0.6);
      lock(ctx2, 7, H - 10, 12, -22, 2.4, 3, L.streak2, 0.6);
    }
    lock(ctx2, -8, H - 18, -19 + sway, H + 4, 3.8, 5, L.streak, 0.8);
    lock(ctx2, 6, H - 20, 17 + sway, H - 2, 3.6, -5, L.style === "wild" ? L.streak2 : L.streak, 0.8);
    lock(ctx2, 0, H - 14, 2 + sway, H + 9, 3.4, 3, L.hairHi, 0.6);
    line(ctx2, [-12, H - 20, -3, H - 25, 8, H - 23], L.hairHi, 2.4);
    lock(ctx2, 1, H - 26, 10 + sway, H - 39, 2.6, -6, L.hair, 1.4);
  }
  function accessories(ctx2, L, dir) {
    if (L.headphones) {
      ctx2.beginPath();
      ctx2.arc(dir === "side" ? -3 : 0, HEAD_Y - 4, 24, Math.PI * 1.13, Math.PI * 1.87);
      ctx2.lineWidth = 6;
      ctx2.strokeStyle = INK;
      ctx2.stroke();
      ctx2.lineWidth = 3;
      ctx2.strokeStyle = L.headphones;
      ctx2.stroke();
      const xs = dir === "side" ? [-5] : [-22, 22];
      for (const x of xs) {
        ellipse(ctx2, x, HEAD_Y + 1, 6, 8.5, "#262a3a", 2);
        ellipse(ctx2, x, HEAD_Y + 1, 3, 5, L.headphones, 0);
      }
    }
  if (L.collar && dir !== 'up') {
    // col montant du manteau (sans motif)
    if (dir === 'side') poly(ctx2, [-13, -42, 3, -43, 18, -40, 14, -29, 1, -27, -11, -30]);
    else poly(ctx2, [-18, -42, -7, -44, 7, -44, 18, -42, 15, -28, 0, -25, -15, -28]);
    paint(ctx2, linear(ctx2, 0, -44, 0, -26, [0, L.topHi, 1, L.top]), 2);
    line(ctx2, dir === 'side' ? [-9, -34, 13, -33] : [-14, -33, 14, -33], L.graffiti, 2);
  }
  if (L.halo) {
    ctx2.save();
    ctx2.translate(dir === 'side' ? -3 : 1, HEAD_Y - 45);
    ctx2.rotate(dir === 'side' ? -0.24 : -0.13);
    ctx2.beginPath();
    ctx2.ellipse(0, 0, 17, 5.2, 0, 0, TAU);
    ctx2.lineWidth = 5; ctx2.strokeStyle = INK; ctx2.stroke();
    ctx2.lineWidth = 2.6; ctx2.strokeStyle = L.halo; ctx2.stroke();
    // éclat détaché : le halo est brisé
    ctx2.beginPath();
    ctx2.ellipse(17, -6, 4.5, 1.6, -0.5, 0, TAU);
    ctx2.lineWidth = 3; ctx2.strokeStyle = L.halo; ctx2.stroke();
    ctx2.restore();
  }
  if (L.hat === 'wide') {
    const hatCol = '#141b30', hatHi = '#263254';
    const ox = dir === 'side' ? 2 : 0;
    // cornes turquoise
    lock(ctx2, ox - 15, HEAD_Y - 28, ox - 25, HEAD_Y - 50, 6.5, -7, L.streak, 1.6);
    if (dir !== 'side') lock(ctx2, ox + 15, HEAD_Y - 28, ox + 25, HEAD_Y - 50, 6.5, 7, L.streak, 1.6);
    // bord large + calotte
    ellipse(ctx2, ox, HEAD_Y - 19, dir === 'side' ? 27 : 32, 7, hatCol, 2, dir === 'side' ? -0.06 : -0.03);
    ctx2.beginPath();
    ctx2.moveTo(ox - 19, HEAD_Y - 20);
    ctx2.quadraticCurveTo(ox - 17, HEAD_Y - 42, ox, HEAD_Y - 43);
    ctx2.quadraticCurveTo(ox + 17, HEAD_Y - 42, ox + 19, HEAD_Y - 20);
    ctx2.closePath();
    paint(ctx2, linear(ctx2, ox - 19, HEAD_Y - 43, ox + 19, HEAD_Y - 20, [0, hatHi, 1, hatCol]), 2);
    line(ctx2, [ox - 19, HEAD_Y - 24, ox + 19, HEAD_Y - 24], L.streak, 2.4);
    if (dir === 'down') {
      // lunettes à verres bleus
      line(ctx2, [ox - 18, HEAD_Y - 27, ox + 18, HEAD_Y - 27], '#0d1220', 4);
      for (const gx of [-9, 9]) {
        ellipse(ctx2, ox + gx, HEAD_Y - 27, 5.2, 5.2, '#35b6ff', 2);
        ellipse(ctx2, ox + gx - 1.8, HEAD_Y - 29, 1.5, 1.5, '#dff7ff', 0);
      }
      // petit éclair jaune accroché au bord
      poly(ctx2, [ox + 20, HEAD_Y - 13, ox + 14, HEAD_Y - 4, ox + 19, HEAD_Y - 4, ox + 12, HEAD_Y + 4]);
      paint(ctx2, L.streak2, 1.2);
    } else if (dir === 'side') {
      ellipse(ctx2, ox + 6, HEAD_Y - 27, 5.2, 5.2, '#35b6ff', 2);
      ellipse(ctx2, ox + 4.2, HEAD_Y - 29, 1.5, 1.5, '#dff7ff', 0);
    }
  }
  }
  function drawHero(ctx2, look, pose) {
    const L = look;
    const { dir, anim, t } = pose;
    const ph = t * TAU;
    let bob = 0, lean = 0, sway = 0, liftL = 0, liftR = 0, swL = 0, swR = 0, armL = 0.28, armR = -0.28, squash = 1;
    if (anim === "idle") {
      bob = Math.sin(ph) * 1.4;
      squash = 1 + Math.sin(ph) * 0.012;
      sway = Math.sin(ph + 1) * 0.8;
    } else if (anim === "run") {
      bob = -Math.abs(Math.sin(ph)) * 4 + 1;
      sway = Math.cos(ph) * 2;
      if (dir === "side") {
        lean = 0.1;
        swL = Math.sin(ph) * 0.9;
        swR = -Math.sin(ph) * 0.9;
        liftL = Math.max(0, Math.cos(ph)) * 3;
        liftR = Math.max(0, -Math.cos(ph)) * 3;
        armL = -Math.sin(ph) * 1.1;
        armR = Math.sin(ph) * 1.1;
      } else {
        liftL = Math.max(0, Math.sin(ph)) * 6;
        liftR = Math.max(0, -Math.sin(ph)) * 6;
        armL = 0.45 + Math.sin(ph) * 0.35;
        armR = -0.45 + Math.sin(ph) * 0.35;
        lean = Math.sin(ph) * 0.035;
      }
    } else if (anim === "attack") {
      const s = t < 0.25 ? -t * 2 : Math.sin(Math.min(1, (t - 0.25) / 0.6) * Math.PI * 0.6);
      lean = (dir === "side" ? 0.22 : 0.08) * s;
      bob = t > 0.25 ? 2 : -1;
      sway = -s * 3;
      swL = 0.35;
      swR = -0.35;
      if (dir === "side") {
        armR = 1.6 - t * 4.4;
        armL = 0.8;
      } else {
        armR = -2.4 + t * 2.6;
        armL = 0.9;
      }
    } else if (anim === "hit") {
      lean = -0.18;
      bob = -2;
      armL = 1.5;
      armR = -1.5;
      swL = 0.4;
      swR = -0.4;
      sway = -3;
    }
    const dead = anim === "death";
    ctx2.save();
    if (dead) {
      ctx2.translate(42, -18);
      ctx2.rotate(-Math.PI / 2 + 0.08);
      armL = 1.2;
      armR = -0.4;
    }
    if (dir === "side") {
      leg(ctx2, L, -2, liftR, swR);
    } else {
      leg(ctx2, L, -6.5, liftL, swL * 0.4);
      leg(ctx2, L, 6.5, liftR, swR * 0.4);
    }
    ctx2.translate(0, bob);
    ctx2.translate(0, -14);
    ctx2.rotate(lean);
    ctx2.scale(1 / squash, squash);
    ctx2.translate(0, 14);
    if (L.scarf) {
      lock(ctx2, dir === "side" ? -6 : 10, -31, dir === "side" ? -30 : 24 + sway, -18 + Math.sin(ph) * 3, 5, 5, L.scarf, 1.8);
    }
    if (dir === "down") {
      backHair(ctx2, L, dir, sway);
      torso(ctx2, L, 12, false, false);
      arm(ctx2, L, -12, -28, armL);
      arm(ctx2, L, 12, -28, armR);
      headShape(ctx2, L, dir);
      ctx2.fillStyle = L.skinShade;
      ctx2.globalAlpha = 0.55;
      ctx2.fillRect(-17, HEAD_Y - 10, 34, 7);
      ctx2.globalAlpha = 1;
      eyes(ctx2, L, dir, anim === "hit", dead);
      if (L.mask) maskCollar(ctx2, L, dir);
      else {
        if (anim === "hit") ellipse(ctx2, 0, -38, 3, 3.4, "#5b1e30", 1.4);
        else line(ctx2, [-4.5, -40, -1, -38, 3, -38.5, 6, -41], INK, 1.8);
        if (L.scarf) rrect(ctx2, -14, -35, 28, 8, 4, L.scarf, 2);
        else if (!L.armor) {
          poly(ctx2, [-13, -34, -4, -29, -10, -24]);
          paint(ctx2, L.topHi, 1.6);
          poly(ctx2, [13, -34, 4, -29, 10, -24]);
          paint(ctx2, L.topHi, 1.6);
        }
      }
      frontHair(ctx2, L, dir, sway);
      accessories(ctx2, L, dir);
    } else if (dir === "up") {
      arm(ctx2, L, -12, -28, armL);
      arm(ctx2, L, 12, -28, armR);
      torso(ctx2, L, 12, true, false);
      headShape(ctx2, L, "down");
      if (L.mask) maskCollar(ctx2, L, dir);
      if (L.scarf) rrect(ctx2, -14, -35, 28, 8, 4, L.scarf, 2);
      fullBackHair(ctx2, L, sway);
      accessories(ctx2, L, dir);
    } else {
      arm(ctx2, L, -2, -27, armL);
      backHair(ctx2, L, dir, sway - 2);
      torso(ctx2, L, 9.5, false, true);
      ctx2.save();
      ctx2.translate(0, 14 - bob * 0.3);
      ctx2.translate(0, -14);
      ctx2.restore();
      headShape(ctx2, L, dir);
      eyes(ctx2, L, dir, anim === "hit", dead);
      if (L.mask) maskCollar(ctx2, L, dir);
      else {
        line(ctx2, [10, -39, 14, -38.5, 17, -40.5], INK, 1.7);
        if (L.scarf) rrect(ctx2, -11, -35, 25, 8, 4, L.scarf, 2);
      }
      frontHair(ctx2, L, dir, sway - 1);
      accessories(ctx2, L, dir);
    }
    if (dir === "side") {
      arm(ctx2, L, 1, -27, armR);
      ctx2.save();
      ctx2.translate(0, -bob);
      leg(ctx2, L, 3, liftL, swL);
      ctx2.restore();
    }
    if (L.crown) crown(ctx2, (dir === "side" ? -2 : 3) + sway * 0.4, HEAD_Y - 44 + Math.sin(ph + 2) * 2, L.crown, 0.92);
    ctx2.restore();
  }

  // src/game/art/monsters.js
  var S = (t, o = 0) => Math.sin(t * TAU + o);
  function glowEye(ctx2, x, y, r, color) {
    ctx2.save();
    ctx2.shadowColor = color;
    ctx2.shadowBlur = 10;
    ellipse(ctx2, x, y, r, r * 0.8, color, 0);
    ctx2.restore();
    ellipse(ctx2, x + r * 0.2, y - r * 0.2, r * 0.35, r * 0.35, "#fff", 0);
  }
  function teeth(ctx2, x, y, w, n, h) {
    for (let i = 0; i < n; i++) {
      const a = x + w / n * i;
      poly(ctx2, [a, y, a + w / n, y, a + w / n / 2, y + h]);
      paint(ctx2, "#f4efe4", 0.8);
    }
  }
  function ghoul(ctx2, t, body, dark, eye) {
    const b = Math.abs(S(t)) * 2.5;
    for (const [x, p] of [[-6, 0], [7, Math.PI]]) {
      const lift = Math.max(0, S(t, p)) * 4;
      rrect(ctx2, x - 4, -11 - lift, 8, 11, 3, dark);
    }
    lock(ctx2, -10, -24 - b, -18, -7 - b + S(t) * 3, 4, -4, dark, 1.8);
    ctx2.beginPath();
    ctx2.moveTo(-13, -10 - b);
    ctx2.bezierCurveTo(-18, -32 - b, 12, -36 - b, 13, -12 - b);
    ctx2.quadraticCurveTo(0, -5 - b, -13, -10 - b);
    paint(ctx2, body);
    ellipse(ctx2, 3, -33 - b, 14, 13, body);
    ellipse(ctx2, -3, -39 - b, 5, 3, "rgba(255,255,255,0.22)", 0, -0.5);
    line(ctx2, [-6, -22 - b, 0, -18 - b, -4, -14 - b], dark, 2);
    glowEye(ctx2, 4, -34 - b, 3.4, eye);
    glowEye(ctx2, 13, -34 - b, 2.8, eye);
    line(ctx2, [0, -39 - b, 8, -37 - b], INK, 2);
    ellipse(ctx2, 9, -26 - b, 5.5, 2.8, "#26070f", 1.4);
    teeth(ctx2, 5, -28 - b, 9, 3, 3);
    lock(ctx2, 5, -21 - b, 22, -19 - b + S(t) * 3, 3.6, -3, body, 1.8);
    ellipse(ctx2, 22, -19 - b + S(t) * 3, 4, 3.5, body);
  }
  function imp(ctx2, t) {
    const y = -24 + S(t) * 3;
    const flap = S(t * 2) * 10;
    for (const d of [-1, 1]) {
      ctx2.beginPath();
      ctx2.moveTo(d * 7, y - 2);
      ctx2.quadraticCurveTo(d * 18, y - 18 - flap, d * 29, y - 8 - flap);
      ctx2.quadraticCurveTo(d * 22, y - 6, d * 21, y + 1 - flap * 0.4);
      ctx2.quadraticCurveTo(d * 16, y - 3, d * 13, y + 5);
      ctx2.closePath();
      paint(ctx2, "#8d1837");
    }
    ellipse(ctx2, 0, y, 10, 11, "#e0324f");
    poly(ctx2, [-8, y - 7, -10, y - 18, -2, y - 10]);
    paint(ctx2, "#3d0b18", 1.5);
    poly(ctx2, [4, y - 10, 13, y - 18, 9, y - 6]);
    paint(ctx2, "#3d0b18", 1.5);
    glowEye(ctx2, 1, y - 2, 2.8, "#ffe14a");
    glowEye(ctx2, 8, y - 2, 2.4, "#ffe14a");
    teeth(ctx2, 0, y + 3, 9, 3, 3.5);
    lock(ctx2, -7, y + 7, -18, y + 14 + S(t) * 3, 2, 5, "#e0324f", 1.2);
  }
  function golem(ctx2, t, stone, hi, core) {
    const b = Math.abs(S(t)) * 2;
    for (const [x, p] of [[-13, 0], [12, Math.PI]]) {
      const l = Math.max(0, S(t, p)) * 4;
      rrect(ctx2, x - 8, -15 - l, 16, 15, 5, stone, 2.4);
    }
    poly(ctx2, [-26, -40 - b, -15, -57 - b, 10, -60 - b, 27, -45 - b, 22, -17 - b, -18, -13 - b]);
    paint(ctx2, linear(ctx2, -20, -60, 20, -10, [0, hi, 0.7, stone]), 2.6);
    line(ctx2, [-16, -45 - b, -6, -36 - b, -10, -25 - b], INK, 1.6);
    line(ctx2, [16, -36 - b, 9, -30 - b, 13, -21 - b], INK, 1.6);
    ctx2.save();
    ctx2.shadowColor = core;
    ctx2.shadowBlur = 12;
    poly(ctx2, [1, -37 - b, 8, -29 - b, 1, -21 - b, -6, -29 - b]);
    paint(ctx2, core, 1.5);
    ctx2.restore();
    rrect(ctx2, -3, -56 - b, 24, 16, 6, hi, 2.4);
    glowEye(ctx2, 6, -48 - b, 3, core);
    glowEye(ctx2, 15, -48 - b, 3, core);
    for (const [x, d] of [[-27, -1], [26, 1]]) {
      const sw = S(t, d > 0 ? 0 : Math.PI) * 4;
      ellipse(ctx2, x + sw * 0.4, -32 - b, 8, 11, stone, 2.4);
      rrect(ctx2, x - 9 + sw, -23 - b, 18, 17, 7, hi, 2.4);
    }
  }
  function cultist(ctx2, t) {
    const y = S(t) * 2;
    poly(ctx2, [-15, -2, -10, -30 + y, 10, -30 + y, 16, -2, 8, -7, 2, -1, -5, -7]);
    paint(ctx2, linear(ctx2, -10, -30, 10, 0, [0, "#7b48b8", 1, "#351f5c"]), 2.2);
    line(ctx2, [0, -26 + y, 1, -8], "#e4b84a", 2);
    ctx2.beginPath();
    ctx2.moveTo(-14, -28 + y);
    ctx2.bezierCurveTo(-18, -52 + y, -2, -58 + y, -8, -60 + y);
    ctx2.bezierCurveTo(14, -56 + y, 20, -42 + y, 14, -27 + y);
    ctx2.quadraticCurveTo(0, -22 + y, -14, -28 + y);
    paint(ctx2, "#5a328f", 2.2);
    ellipse(ctx2, 4, -37 + y, 9.5, 10, "#0d0716", 1.6);
    glowEye(ctx2, 3, -38 + y, 2.4, "#ff5cf0");
    glowEye(ctx2, 10, -38 + y, 2.1, "#ff5cf0");
    line(ctx2, [18, -42 + y, 20, 0], "#6a4326", 3.5);
    ctx2.save();
    ctx2.shadowColor = "#ff5cf0";
    ctx2.shadowBlur = 14;
    ellipse(ctx2, 18, -47 + y, 5.5 + S(t * 2), 5.5 + S(t * 2), radial(ctx2, 18, -47 + y, 7, [0, "#fff", 1, "#e23bd8"]), 1.4);
    ctx2.restore();
    ellipse(ctx2, 18, -22 + y, 3.6, 3.6, "#c9a6e8", 1.6);
  }
  function bomber(ctx2, t) {
    const p = 1 + S(t * 2) * 0.05;
    const b = Math.abs(S(t)) * 3;
    for (const [x, o] of [[-8, 0], [9, Math.PI]]) ellipse(ctx2, x, -3 - Math.max(0, S(t, o)) * 4, 6, 4, "#4a1c14");
    ellipse(ctx2, 0, -21 - b, 18 * p, 17 / p, radial(ctx2, -5, -28 - b, 30, [0, "#ffb44a", 0.45, "#f0641f", 1, "#a32410"]), 2.4);
    line(ctx2, [-14, -14 - b, -7, -18 - b, -9, -10 - b], "#ffd76a", 1.6);
    rrect(ctx2, -6, -43 - b, 12, 8, 2, "#4b4454", 2);
    ctx2.beginPath();
    ctx2.moveTo(0, -43 - b);
    ctx2.quadraticCurveTo(2, -54 - b, 11, -51 - b);
    ctx2.strokeStyle = "#d9c59a";
    ctx2.lineWidth = 2.4;
    ctx2.stroke();
    const f = 4 + S(t * 3) * 1.6;
    ctx2.save();
    ctx2.shadowColor = "#ffd23a";
    ctx2.shadowBlur = 12;
    poly(ctx2, [11, -51 - b - f * 1.6, 13, -53 - b, 11 + f * 1.5, -51 - b, 13, -49 - b, 11, -51 - b + f, 9, -49 - b, 11 - f, -51 - b, 9, -53 - b]);
    ctx2.fillStyle = "#fff3a0";
    ctx2.fill();
    ctx2.restore();
    line(ctx2, [-2, -30 - b, 6, -26 - b], INK, 3);
    line(ctx2, [17, -31 - b, 10, -26 - b], INK, 3);
    ellipse(ctx2, 3, -23 - b, 2.8, 3.2, "#fff4d0", 1.2);
    ellipse(ctx2, 12, -23 - b, 2.6, 3.2, "#fff4d0", 1.2);
    ellipse(ctx2, 4, -23 - b, 1.2, 1.6, INK, 0);
    ellipse(ctx2, 13, -23 - b, 1.2, 1.6, INK, 0);
    ellipse(ctx2, 8, -13 - b, 7, 3.6, "#36100b", 1.4);
    teeth(ctx2, 2, -16 - b, 12, 4, 3);
  }
  function knight(ctx2, t) {
    const b = Math.abs(S(t)) * 2;
    lock(ctx2, -8, -44 - b, -30, -6 + S(t) * 3, 9, 6, "#8f1029", 2);
    for (const [x, o] of [[-9, 0], [9, Math.PI]]) rrect(ctx2, x - 6, -18 - Math.max(0, S(t, o)) * 4, 12, 18, 4, "#2a2735", 2.4);
    poly(ctx2, [-16, -46 - b, 16, -46 - b, 12, -16 - b, -12, -16 - b]);
    paint(ctx2, linear(ctx2, -16, -46, 16, -16, [0, "#55506a", 0.6, "#262333"]), 2.6);
    poly(ctx2, [0, -40 - b, 7, -32 - b, 0, -22 - b, -7, -32 - b]);
    paint(ctx2, "#c4203e", 1.6);
    for (const d of [-1, 1]) {
      ellipse(ctx2, d * 17, -42 - b, 9, 8, "#3a3649", 2.4);
      poly(ctx2, [d * 17, -48 - b, d * 27, -55 - b, d * 23, -43 - b]);
      paint(ctx2, "#d9d2c4", 1.6);
    }
    rrect(ctx2, -12, -67 - b, 25, 23, 9, "#332f42", 2.6);
    for (const d of [-1, 1]) lock(ctx2, d * 10, -63 - b, d * 22, -82 - b, 4.6, d * 7, "#d9d2c4", 1.8);
    rrect(ctx2, -5, -58 - b, 18, 6, 2, INK, 0);
    glowEye(ctx2, 1, -55 - b, 2.4, "#ff3048");
    glowEye(ctx2, 9, -55 - b, 2.4, "#ff3048");
    ctx2.save();
    ctx2.translate(20, -28 - b);
    ctx2.rotate(0.5 + S(t) * 0.15);
    rrect(ctx2, -3.5, -40, 7, 36, 3, "#c9cddd", 2);
    line(ctx2, [0, -36, 0, -9], "#ff3048", 1.6);
    rrect(ctx2, -10, -5, 20, 5, 2, "#e0b04a", 2);
    rrect(ctx2, -2.5, 0, 5, 11, 2, "#4a2c20", 1.8);
    ctx2.restore();
  }
  function zombie(ctx2, t) {
    const b = Math.abs(S(t)) * 2;
    for (const [x, o] of [[-6, 0], [6, Math.PI]]) {
      const l = Math.max(0, S(t, o)) * 4;
      rrect(ctx2, x - 4.5, -14 - l, 9, 12, 3, "#3a4766");
      rrect(ctx2, x - 5, -5 - l, 12, 6, 3, "#2a2028");
    }
    rrect(ctx2, -11, -32 - b, 22, 21, 7, "#9a5136", 2.2);
    line(ctx2, [-4, -31 - b, -1, -22 - b, -5, -15 - b], "#5f2c1e", 2);
    line(ctx2, [2, -20 - b, 8, -24 - b], "#e8dcc0", 2);
    ellipse(ctx2, 2, -41 - b, 13, 12.5, "#b9d0a4");
    ctx2.beginPath();
    ctx2.arc(1, -45 - b, 13, Math.PI, TAU);
    ctx2.closePath();
    paint(ctx2, "#33548c", 2.2);
    rrect(ctx2, 6, -47 - b, 16, 5, 2, "#2a4474", 1.8);
    ellipse(ctx2, 4, -39 - b, 3.6, 3.6, "#fff6c2", 1.4);
    ellipse(ctx2, 12, -39 - b, 2.6, 2.6, "#fff6c2", 1.2);
    ellipse(ctx2, 5, -39 - b, 1.4, 1.4, "#a31b1b", 0);
    ellipse(ctx2, 12.5, -39 - b, 1.1, 1.1, "#a31b1b", 0);
    line(ctx2, [3, -33 - b, 7, -31 - b, 10, -33 - b, 13, -31 - b], INK, 1.6);
    for (const o of [0, 5]) {
      rrect(ctx2, 3 + o, -28 - b + o + S(t, o) * 1.5, 17, 6, 3, "#9a5136", 1.8);
      ellipse(ctx2, 21 + o, -25 - b + o + S(t, o) * 1.5, 3.6, 3.4, "#b9d0a4", 1.6);
    }
  }
  function wraith(ctx2, t) {
    const y = S(t) * 4;
    ctx2.save();
    ctx2.globalAlpha = 0.94;
    ctx2.beginPath();
    ctx2.moveTo(-17, -26 + y);
    ctx2.bezierCurveTo(-18, -58 + y, 18, -58 + y, 17, -26 + y);
    ctx2.quadraticCurveTo(16, -12 + y, 20, -4 + y + S(t, 1) * 4);
    ctx2.quadraticCurveTo(8, -10 + y, 5, -3 + y + S(t, 2) * 4);
    ctx2.quadraticCurveTo(-1, -12 + y, -8, -2 + y + S(t, 3) * 4);
    ctx2.quadraticCurveTo(-12, -11 + y, -28, -8 + y + S(t, 4) * 4);
    ctx2.quadraticCurveTo(-18, -16 + y, -17, -26 + y);
    paint(ctx2, linear(ctx2, 0, -55, 0, 0, [0, "#e4f6ff", 0.5, "#8fc4e8", 1, "rgba(80,110,190,0.55)"]), 2.2);
    ctx2.restore();
    ellipse(ctx2, 0, -34 + y, 5, 7, "#101a33", 1.4, 0.2);
    ellipse(ctx2, 12, -34 + y, 4, 6, "#101a33", 1.4, -0.2);
    glowEye(ctx2, 1, -33 + y, 1.8, "#6df2ff");
    glowEye(ctx2, 12, -33 + y, 1.6, "#6df2ff");
    ellipse(ctx2, 7, -22 + y, 3.4, 5 + S(t), "#101a33", 1.4);
    lock(ctx2, 12, -24 + y, 28, -30 + y + S(t) * 3, 3.6, 4, "#b8dff5", 1.6);
  }
  function drone(ctx2, t) {
    for (let i = 0; i < 4; i++) {
      const d = i < 2 ? -1 : 1;
      const l = Math.max(0, S(t, i * 1.7)) * 5;
      const x = d * (10 + i % 2 * 8);
      line(ctx2, [d * 6, -20, x * 1.35, -27 - l, x * 1.65, -l], INK, 6);
      line(ctx2, [d * 6, -20, x * 1.35, -27 - l, x * 1.65, -l], "#8b93ab", 3);
    }
    ellipse(ctx2, 0, -20, 14, 12, radial(ctx2, -4, -26, 22, [0, "#eef2ff", 0.5, "#9aa3bd", 1, "#3c4258"]), 2.4);
    ellipse(ctx2, 6, -20, 7, 7, "#141827", 1.8);
    glowEye(ctx2, 7, -20, 4, "#35f0ff");
    line(ctx2, [-5, -31, -9, -40], INK, 2);
    ellipse(ctx2, -9, -41, 2.4, 2.4, S(t * 2) > 0 ? "#ff4d6d" : "#5a1a28", 1.2);
  }
  function turret(ctx2, t) {
    const y = -30 + S(t) * 3;
    ctx2.save();
    ctx2.globalAlpha = 0.7;
    ellipse(ctx2, 0, y + 20, 10, 3 + S(t * 3), "#5ff0ff", 0);
    ctx2.restore();
    for (const d of [-1, 1]) {
      poly(ctx2, [d * 12, y - 8, d * 27, y - 14, d * 24, y + 6, d * 12, y + 8]);
      paint(ctx2, "#5b5a86", 2);
    }
    ellipse(ctx2, 0, y, 15, 15, radial(ctx2, -5, y - 7, 25, [0, "#f5f2ff", 0.5, "#a8a2d0", 1, "#433d6b"]), 2.4);
    rrect(ctx2, 8, y - 6, 16, 12, 3, "#2b2848", 2);
    glowEye(ctx2, 22, y, 4, "#ff4fd8");
    line(ctx2, [-8, y - 6, -2, y - 9], "#ff4fd8", 2.5);
  }
  function wolf(ctx2, t) {
    const b = S(t * 2) * 1.5;
    lock(ctx2, -17, -22, -33, -34 + S(t) * 5, 5, -6, "#6c4a36", 2);
    for (const [x, o, c] of [[-14, 0, "#4d3326"], [6, 2.4, "#4d3326"], [-8, 3.1, "#6c4a36"], [13, 5.5, "#6c4a36"]]) {
      const a = S(t, o) * 5;
      line(ctx2, [x, -17, x + a, -2 - Math.max(0, S(t, o + 1.5)) * 4], INK, 9);
      line(ctx2, [x, -17, x + a, -2 - Math.max(0, S(t, o + 1.5)) * 4], c, 5);
    }
    ellipse(ctx2, -2, -22 + b, 20, 12, "#7d573e", 2.4);
    ellipse(ctx2, 0, -17 + b, 13, 5, "#c9a583", 0);
    poly(ctx2, [6, -38 + b, 7, -51 + b, 15, -40 + b]);
    paint(ctx2, "#5a3b2a", 1.8);
    ellipse(ctx2, 16, -30 + b, 12, 11, "#8a6247", 2.4);
    poly(ctx2, [18, -40 + b, 25, -50 + b, 26, -36 + b]);
    paint(ctx2, "#6c4a36", 1.8);
    rrect(ctx2, 22, -30 + b, 13, 9, 4, "#c9a583", 2);
    ellipse(ctx2, 34, -28 + b, 2.6, 2.4, INK, 0);
    glowEye(ctx2, 21, -33 + b, 2.6, "#ffd02e");
    line(ctx2, [16, -39 + b, 25, -35 + b], INK, 2.2);
    teeth(ctx2, 24, -22 + b, 9, 3, 3.5);
  }
  function shroom(ctx2, t) {
    const sq = S(t) * 0.08;
    ctx2.save();
    ctx2.scale(1 + sq, 1 - sq);
    rrect(ctx2, -10, -22, 20, 22, 8, "#efe3c8", 2.2);
    ellipse(ctx2, 0, -13, 2.4, 3, INK, 0);
    ellipse(ctx2, 7, -13, 2.2, 3, INK, 0);
    line(ctx2, [-3, -18, 2, -16], INK, 1.8);
    line(ctx2, [10, -18, 5, -16], INK, 1.8);
    ctx2.beginPath();
    ctx2.moveTo(-23, -19);
    ctx2.bezierCurveTo(-24, -52, 24, -52, 23, -19);
    ctx2.quadraticCurveTo(0, -27, -23, -19);
    paint(ctx2, linear(ctx2, 0, -45, 0, -20, [0, "#ef5a46", 1, "#a61f2c"]), 2.4);
    ellipse(ctx2, -10, -34, 5, 4, "#fff1d8", 1);
    ellipse(ctx2, 7, -39, 4, 3, "#fff1d8", 1);
    ellipse(ctx2, 14, -27, 3.4, 2.8, "#fff1d8", 1);
    ctx2.restore();
  }
  function titan(ctx2, t) {
    const b = Math.abs(S(t)) * 3;
    for (const [x, o] of [[-30, 0], [28, Math.PI]]) {
      const l = Math.max(0, S(t, o)) * 7;
      rrect(ctx2, x - 17, -38 - l, 34, 38, 8, "#63616e", 3);
      rrect(ctx2, x - 20, -13 - l, 40, 14, 5, "#46444f", 3);
    }
    for (const x of [-34, -22]) line(ctx2, [x, -110 - b, x - 14, -140 - b, x - 7, -146 - b], "#8a4a2c", 4);
    poly(ctx2, [-56, -95 - b, -36, -122 - b, 22, -126 - b, 56, -102 - b, 43, -42 - b, -40, -36 - b]);
    paint(ctx2, linear(ctx2, -40, -125, 40, -30, [0, "#b9b6c2", 0.45, "#807d8c", 1, "#4e4b58"]), 3.4);
    line(ctx2, [-40, -95 - b, -20, -80 - b, -28, -60 - b, -14, -48 - b], INK, 2.5);
    line(ctx2, [40, -90 - b, 25, -72 - b, 33, -55 - b], INK, 2.5);
    line(ctx2, [-44, -70 - b, -20, -66 - b], "#ffcc2e", 6);
    ctx2.save();
    ctx2.shadowColor = "#ff8a1e";
    ctx2.shadowBlur = 24 + S(t * 2) * 8;
    ellipse(ctx2, 3, -74 - b, 17, 17, radial(ctx2, 3, -74 - b, 18, [0, "#fff6c0", 0.5, "#ffa41e", 1, "#c43d00"]), 3);
    ctx2.restore();
    rrect(ctx2, 0, -150 - b, 30, 44, 7, "#33323d", 3.4);
    [["#ff3b3b", -140], ["#ffb21e", -128], ["#3dff8a", -116]].forEach(([c, y], i) => {
      ellipse(ctx2, 15, y - b, 5, 5, Math.floor(t * 3) === i ? c : "#55505c", 1.6);
    });
    for (const [x, o] of [[-62, Math.PI], [62, 0]]) {
      const sw = S(t, o) * 8;
      ellipse(ctx2, x, -96 - b, 19, 19, "#8c8998", 3.4);
      rrect(ctx2, x - 13 + sw * 0.5, -85 - b, 26, 36, 9, "#6d6a78", 3);
      rrect(ctx2, x - 21 + sw, -55 - b, 42, 38, 11, "#9a97a6", 3.4);
      for (let i = -1; i < 2; i++) line(ctx2, [x + sw + i * 10, -30 - b, x + sw + i * 10, -19 - b], INK, 2);
    }
  }
  function reaper(ctx2, t) {
    const y = S(t) * 6;
    ctx2.beginPath();
    ctx2.moveTo(-38, -90 + y);
    ctx2.quadraticCurveTo(-52, -40 + y, -62, -10 + y + S(t, 1) * 7);
    ctx2.quadraticCurveTo(-36, -26 + y, -28, -2 + y + S(t, 2) * 7);
    ctx2.quadraticCurveTo(-12, -28 + y, 2, -4 + y + S(t, 3) * 7);
    ctx2.quadraticCurveTo(12, -30 + y, 34, -6 + y + S(t, 4) * 7);
    ctx2.quadraticCurveTo(44, -50 + y, 36, -92 + y);
    ctx2.closePath();
    paint(ctx2, linear(ctx2, 0, -100, 0, 0, [0, "#3b3450", 0.6, "#17121f", 1, "#30204a"]), 3.4);
    ctx2.beginPath();
    ctx2.moveTo(-34, -84 + y);
    ctx2.bezierCurveTo(-42, -134 + y, -8, -148 + y, -24, -158 + y);
    ctx2.bezierCurveTo(26, -148 + y, 48, -116 + y, 34, -84 + y);
    ctx2.quadraticCurveTo(0, -70 + y, -34, -84 + y);
    paint(ctx2, "#2a2338", 3.4);
    ellipse(ctx2, 6, -102 + y, 22, 22, "#e9e2d2", 2.6);
    ellipse(ctx2, -1, -105 + y, 7, 8, INK, 0);
    ellipse(ctx2, 19, -105 + y, 6, 7.5, INK, 0);
    glowEye(ctx2, 0, -104 + y, 3.6, "#ff2d55");
    glowEye(ctx2, 19, -104 + y, 3.2, "#ff2d55");
    poly(ctx2, [9, -96 + y, 13, -90 + y, 6, -90 + y]);
    paint(ctx2, INK, 0);
    for (let i = -2; i < 4; i++) line(ctx2, [i * 5 + 5, -86 + y, i * 5 + 5, -79 + y], INK, 1.6);
    ctx2.save();
    ctx2.translate(46, -62 + y);
    ctx2.rotate(0.12 + S(t) * 0.1);
    line(ctx2, [0, -84, 0, 55], INK, 10);
    line(ctx2, [0, -84, 0, 55], "#6b4a34", 5);
    ctx2.beginPath();
    ctx2.moveTo(4, -86);
    ctx2.bezierCurveTo(-34, -108, -72, -86, -84, -48);
    ctx2.bezierCurveTo(-56, -76, -28, -74, 2, -66);
    ctx2.closePath();
    paint(ctx2, linear(ctx2, -80, -100, 0, -60, [0, "#ff6a86", 0.4, "#e9ecf8", 1, "#7b8096"]), 3);
    ellipse(ctx2, 0, -20, 8, 7, "#e9e2d2", 2.4);
    ctx2.restore();
  }
  function voidQueen(ctx2, t) {
    const y = S(t) * 6;
    for (let i = 0; i < 6; i++) {
      const d = i % 2 ? 1 : -1;
      const k = Math.floor(i / 2);
      lock(ctx2, d * 14, -62 + y + k * 6, d * (60 - k * 10) + S(t, i) * 10, -18 + k * 12 + y, 10, d * 18, k % 2 ? "#4b1d82" : "#33125e", 2.6);
    }
    for (const d of [-1, 1]) {
      poly(ctx2, [d * 16, -84 + y, d * 74, -142 + y - S(t) * 8, d * 62, -96 + y, d * 80, -82 + y, d * 44, -74 + y, d * 48, -52 + y, d * 16, -62 + y]);
      paint(ctx2, linear(ctx2, 0, -140, 0, -50, [0, "#c46bff", 1, "#2c0f52"]), 3);
    }
    poly(ctx2, [-18, -82 + y, 18, -82 + y, 34, -14 + y, 0, -30 + y, -34, -14 + y]);
    paint(ctx2, linear(ctx2, -20, -80, 20, -10, [0, "#7a33c4", 1, "#1f0a3c"]), 3.2);
    ctx2.save();
    ctx2.shadowColor = "#ff6df2";
    ctx2.shadowBlur = 20;
    poly(ctx2, [0, -76 + y, 8, -64 + y, 0, -52 + y, -8, -64 + y]);
    paint(ctx2, "#ff8cf5", 2);
    ctx2.restore();
    for (const d of [-1, 1]) lock(ctx2, d * 12, -108 + y, d * 34, -62 + y + S(t, d) * 5, 10, d * 8, "#e7d8ff", 2.4);
    ellipse(ctx2, 0, -101 + y, 20, 21, "#d7c2f2", 3);
    lock(ctx2, -4, -122 + y, -22, -96 + y, 9, 6, "#f2e9ff", 2);
    lock(ctx2, 2, -122 + y, 23, -100 + y, 9, -6, "#f2e9ff", 2);
    glowEye(ctx2, -7, -100 + y, 4, "#ff2fd0");
    glowEye(ctx2, 10, -100 + y, 4, "#ff2fd0");
    line(ctx2, [-5, -89 + y, 2, -87 + y, 9, -90 + y], "#5b1470", 2.4);
    ctx2.save();
    ctx2.shadowColor = "#b44dff";
    ctx2.shadowBlur = 18;
    poly(ctx2, [-22, -116 + y, -30, -150 + y, -13, -130 + y, 0, -160 + y, 13, -130 + y, 30, -150 + y, 22, -116 + y, 0, -123 + y]);
    paint(ctx2, linear(ctx2, 0, -160, 0, -115, [0, "#fff", 0.35, "#d08bff", 1, "#6c1fc4"]), 3);
    ctx2.restore();
  }
  function omega(ctx2, t) {
    const b = Math.abs(S(t)) * 3;
    for (const [x, o] of [[-28, 0], [28, Math.PI]]) {
      const l = Math.max(0, S(t, o)) * 7;
      poly(ctx2, [x - 11, -54 - l, x + 11, -54 - l, x + 16, -8 - l, x - 16, -8 - l]);
      paint(ctx2, "#3b4052", 3);
      rrect(ctx2, x - 22, -14 - l, 44, 15, 5, "#dfe4f2", 3);
      ellipse(ctx2, x, -34 - l, 9, 9, "#dfe4f2", 2.4);
    }
    rrect(ctx2, -24, -64 - b, 48, 18, 6, "#2a2e3d", 3);
    poly(ctx2, [-48, -124 - b, 48, -124 - b, 36, -68 - b, 0, -56 - b, -36, -68 - b]);
    paint(ctx2, linear(ctx2, -45, -125, 45, -55, [0, "#ffffff", 0.5, "#b9c0d6", 1, "#5d6580"]), 3.4);
    line(ctx2, [-36, -112 - b, -18, -104 - b, -18, -78 - b], "#2a2e3d", 4);
    line(ctx2, [36, -112 - b, 18, -104 - b, 18, -78 - b], "#2a2e3d", 4);
    ctx2.save();
    ctx2.shadowColor = "#2ff3ff";
    ctx2.shadowBlur = 26 + S(t * 2) * 8;
    ellipse(ctx2, 0, -92 - b, 15, 15, radial(ctx2, 0, -92 - b, 16, [0, "#fff", 0.5, "#43e9ff", 1, "#0d6f99"]), 3.4);
    ctx2.restore();
    rrect(ctx2, -18, -148 - b, 36, 26, 8, "#3b4052", 3);
    rrect(ctx2, -12, -139 - b, 28, 8, 3, INK, 0);
    glowEye(ctx2, 2 + S(t) * 7, -135 - b, 4, "#ff3355");
    for (const d of [-1, 1]) {
      line(ctx2, [d * 14, -145 - b, d * 30, -164 - b], INK, 6);
      line(ctx2, [d * 14, -145 - b, d * 30, -164 - b], "#dfe4f2", 3);
      rrect(ctx2, d * 58 - 23, -134 - b, 46, 38, 12, "#dfe4f2", 3.4);
      line(ctx2, [d * 58 - 12, -120 - b, d * 58 + 12, -120 - b], "#ff3355", 4);
      rrect(ctx2, d * 61 - 15, -96 - b + S(t, d) * 4, 30, 50, 8, "#454b60", 3);
      rrect(ctx2, d * 61 - 11, -50 - b + S(t, d) * 4, 22, 18, 4, "#1d2130", 3);
      glowEye(ctx2, d * 61, -34 - b + S(t, d) * 4, 6, "#43e9ff");
    }
  }
  function beast(ctx2, t) {
    const b = S(t * 2) * 3;
    lock(ctx2, -50, -62 + b, -100, -100 + S(t) * 10, 12, -14, "#7c1526", 3);
    for (const [x, o, c] of [[-40, 0, "#64101f"], [22, 2.5, "#64101f"], [-24, 3.2, "#8e1c2e"], [40, 5.6, "#8e1c2e"]]) {
      const a = S(t, o) * 10;
      const l = Math.max(0, S(t, o + 1.5)) * 8;
      line(ctx2, [x, -52, x + a * 0.4, -28, x + a, -6 - l], INK, 24);
      line(ctx2, [x, -52, x + a * 0.4, -28, x + a, -6 - l], c, 18);
      ellipse(ctx2, x + a + 3, -5 - l, 13, 8, c, 3);
      teeth(ctx2, x + a, -2 - l, 16, 3, 6);
    }
    ellipse(ctx2, -8, -64 + b, 55, 36, linear(ctx2, 0, -100, 0, -30, [0, "#c4324a", 1, "#5e0f1f"]), 3.4);
    for (let i = 0; i < 5; i++) {
      const x = -45 + i * 18;
      const h = 20 + (i === 2 ? 12 : 0);
      poly(ctx2, [x - 9, -93 + b + Math.abs(i - 2) * 4, x - 2, -93 + b - h, x + 10, -95 + b + Math.abs(i - 2) * 4]);
      paint(ctx2, "#e8dcc2", 2.6);
    }
    ellipse(ctx2, 42, -72 + b, 33, 30, "#a6253a", 3.4);
    poly(ctx2, [22, -95 + b, 44, -106 + b, 66, -92 + b, 60, -78 + b, 46, -84 + b, 28, -78 + b]);
    paint(ctx2, "#e8dcc2", 2.8);
    for (const [x, d] of [[28, -1], [60, 1]]) lock(ctx2, x, -96 + b, x + d * 24 + 6, -134 + b, 9, d * 16, "#f2e8d0", 2.8);
    glowEye(ctx2, 38, -76 + b, 5.5, "#ffd21e");
    glowEye(ctx2, 59, -76 + b, 5, "#ffd21e");
    rrect(ctx2, 40, -66 + b, 38, 24, 10, "#8e1c2e", 3);
    ellipse(ctx2, 76, -61 + b, 5, 4, INK, 0);
    ellipse(ctx2, 60, -48 + b, 15, 6 + S(t) * 2, "#25050b", 2);
    teeth(ctx2, 45, -54 + b, 30, 5, 8);
  }
  var M = (draw, w, h, extra = {}) => ({ draw, w, h, ...extra });
  var MONSTERS = {
    ghoul: M((c, t) => ghoul(c, t, "#8a55c9", "#4d2a78", "#ff3355"), 64, 64),
    ghoul_urban: M((c, t) => ghoul(c, t, "#7a7f99", "#43475e", "#ff5a36"), 64, 64),
    ghoul_dark: M((c, t) => ghoul(c, t, "#5c4a66", "#2c2134", "#ffb01e"), 64, 64),
    ghoul_future: M((c, t) => ghoul(c, t, "#3f8fb5", "#1d4a66", "#ff4fd8"), 64, 64),
    imp: M(imp, 72, 58),
    golem: M((c, t) => golem(c, t, "#6f6c7d", "#a5a2b5", "#ff8c2e"), 88, 78),
    golem_violet: M((c, t) => golem(c, t, "#49306e", "#7b56ad", "#ff6df2"), 88, 78),
    cultist: M(cultist, 66, 78),
    bomber: M(bomber, 60, 68),
    knight: M(knight, 92, 100),
    zombie: M(zombie, 66, 66),
    wraith: M(wraith, 70, 68, { rim: "rgba(140,220,255,0.6)" }),
    drone: M(drone, 72, 56),
    turret: M(turret, 66, 62),
    wolf: M(wolf, 86, 66),
    shroom: M(shroom, 62, 58),
    boss_titan: M(titan, 184, 176, { frames: 8, res: 1.6 }),
    boss_reaper: M(reaper, 200, 188, { frames: 8, res: 1.6, rim: "rgba(255,60,90,0.55)" }),
    boss_queen: M(voidQueen, 190, 184, { frames: 8, res: 1.6, rim: "rgba(200,110,255,0.7)" }),
    boss_omega: M(omega, 184, 190, { frames: 8, res: 1.6, rim: "rgba(80,230,255,0.55)" }),
    boss_beast: M(beast, 228, 168, { frames: 8, res: 1.6 })
  };

  // src/game/art/sheets.js
  var HERO_CELL = { w: 192, h: 208, footX: 96, footY: 190, scale: 1.72 };
  var HERO_ROWS = {
    idle_down: [0, 4],
    idle_side: [1, 4],
    idle_up: [2, 4],
    run_down: [3, 6],
    run_side: [4, 6],
    run_up: [5, 6],
    attack_down: [6, 5],
    attack_side: [7, 5],
    attack_up: [8, 5],
    hit: [9, 1],
    death: [10, 1]
  };
  function buildHeroSheet(id) {
    const look = LOOKS[id];
    const { w, h, footX, footY, scale } = HERO_CELL;
    const sheet = makeCanvas(w * 6, h * 11);
    const sx = sheet.getContext("2d");
    const cell = makeCanvas(w, h);
    const cx = cell.getContext("2d");
    for (const [key2, [row, frames]] of Object.entries(HERO_ROWS)) {
      const [anim, dir = "down"] = key2.split("_");
      for (let f = 0; f < frames; f++) {
        cx.clearRect(0, 0, w, h);
        cx.save();
        cx.translate(footX, footY);
        cx.scale(scale, scale);
        const t = anim === "attack" ? f / (frames - 1) : f / frames;
        drawHero(cx, look, { anim, dir, t });
        cx.restore();
        sx.drawImage(outlined(cell, 2.4, look.rim), f * w, row * h);
      }
    }
    return sheet;
  }
  function buildMonsterSheet(id) {
    const m = MONSTERS[id];
    const frames = m.frames || 6;
    const s = m.res || 2;
    const w = m.w * s;
    const h = m.h * s;
    const sheet = makeCanvas(w * frames, h);
    const sx = sheet.getContext("2d");
    const cell = makeCanvas(w, h);
    const cx = cell.getContext("2d");
    for (let f = 0; f < frames; f++) {
      cx.clearRect(0, 0, w, h);
      cx.save();
      cx.translate(w / 2, h - 8 * s);
      cx.scale(s, s);
      m.draw(cx, f / frames);
      cx.restore();
      sx.drawImage(outlined(cell, 1.5 * s, m.rim), f * w, 0);
    }
    return { sheet, flash: tint(sheet, "#ffffff"), frames, w, h, s, footY: h - 8 * s };
  }

  // src/game/art/world.js
  var TILE = 1024;
  function buildGround(theme) {
    const c = makeCanvas(TILE, TILE);
    const x = c.getContext("2d");
    const r = seeded(theme.length * 977 + theme.charCodeAt(0));
    const R = (a, b) => a + r() * (b - a);
    const wrap = (px, py, m, fn) => {
      for (const ox of [-TILE, 0, TILE])
        for (const oy of [-TILE, 0, TILE])
          if (px + ox > -m && px + ox < TILE + m && py + oy > -m && py + oy < TILE + m) fn(px + ox, py + oy);
    };
    const blotches = (n, colors, min, max) => {
      for (let i = 0; i < n; i++) {
        const px = R(0, TILE), py = R(0, TILE), s = R(min, max), col = colors[Math.floor(r() * colors.length)];
        wrap(px, py, s, (a, b) => {
          x.fillStyle = radial(x, a, b, s, [0, col, 1, col.replace(/[\d.]+\)$/, "0)")]);
          x.fillRect(a - s, b - s, s * 2, s * 2);
        });
      }
    };
    const speckle = (n, colors, min, max) => {
      for (let i = 0; i < n; i++) {
        const px = R(0, TILE), py = R(0, TILE), s = R(min, max);
        x.fillStyle = colors[Math.floor(r() * colors.length)];
        wrap(px, py, s, (a, b) => {
          x.beginPath();
          x.ellipse(a, b, s, s * 0.7, px, 0, TAU);
          x.fill();
        });
      }
    };
    const cracks = (n, color, w, glow2) => {
      for (let i = 0; i < n; i++) {
        const pts = [0, 0];
        let a = R(0, TAU), px = 0, py = 0;
        for (let k = 0; k < 7; k++) {
          a += R(-0.9, 0.9);
          px += Math.cos(a) * R(10, 28);
          py += Math.sin(a) * R(10, 28);
          pts.push(px, py);
        }
        wrap(R(0, TILE), R(0, TILE), 200, (ox, oy) => {
          x.save();
          x.translate(ox, oy);
          if (glow2) {
            x.shadowColor = glow2;
            x.shadowBlur = 12;
          }
          line(x, pts, color, w);
          line(x, [pts[6], pts[7], pts[6] + 18, pts[7] - 12, pts[6] + 24, pts[7] - 30], color, w * 0.6);
          x.restore();
        });
      }
    };
    const slabs = (size, colors, gap, edge, jitter = 0) => {
      const n = TILE / size;
      for (let j = 0; j < n; j++) {
        const off = j % 2 * size * 0.5;
        for (let i = 0; i < n; i++) {
          const col = colors[Math.floor(r() * colors.length)];
          const j1 = R(0, jitter), j2 = R(0, jitter);
          wrap(i * size + off, j * size, size, (a, b) => {
            x.fillStyle = col;
            x.beginPath();
            x.roundRect(a + gap + j1, b + gap + j2, size - gap * 2 - j1, size - gap * 2 - j2, 10);
            x.fill();
            line(x, [a + gap + j1 + 8, b + gap + j2 + 2, a + size - gap - 10, b + gap + j2 + 2], edge, 3);
          });
        }
      }
    };
    const fill = (col) => {
      x.fillStyle = col;
      x.fillRect(0, 0, TILE, TILE);
    };
    if (theme === "urban") {
      fill("#24232e");
      slabs(256, ["#454352", "#413f4e", "#494757", "#3f3d4b"], 3, "rgba(255,255,255,0.09)");
      blotches(40, ["rgba(20,18,28,0.35)", "rgba(110,100,130,0.16)"], 40, 150);
      speckle(1400, ["rgba(255,255,255,0.08)", "rgba(0,0,0,0.22)"], 1, 3);
      cracks(16, "rgba(14,12,20,0.75)", 2.4);
      x.globalAlpha = 0.5;
      for (let i = 0; i < 6; i++) rrect(x, 500, i * 170 + 20, 20, 92, 4, "#e6b93e", 0);
      for (let i = 0; i < 6; i++) rrect(x, 70 + i * 40, 750, 22, 120, 3, "#c9c6d6", 0);
      x.globalAlpha = 1;
      for (const [a, b] of [[250, 260], [800, 620]]) {
        ellipse(x, a, b, 46, 46, "#2f2e3a", 5, 0, "#1a1922");
        for (let i = -2; i <= 2; i++) line(x, [a - 30 + Math.abs(i) * 5, b + i * 13, a + 30 - Math.abs(i) * 5, b + i * 13], "#191820", 5);
      }
    } else if (theme === "dark") {
      fill("#221c22");
      blotches(130, ["rgba(70,54,56,0.5)", "rgba(8,6,10,0.5)", "rgba(90,60,50,0.22)"], 40, 160);
      speckle(2200, ["rgba(255,235,220,0.07)", "rgba(0,0,0,0.3)"], 1, 3.5);
      speckle(90, ["#453b42", "#514449", "#362e35"], 5, 11);
      cracks(34, "rgba(6,4,7,0.9)", 3.5);
      cracks(6, "rgba(255,92,40,0.55)", 2, "#ff5a1e");
      for (let i = 0; i < 12; i++) {
        const a = R(0, TILE), b = R(0, TILE), ang = R(0, TAU);
        wrap(a, b, 40, (px, py) => {
          x.save();
          x.translate(px, py);
          x.rotate(ang);
          line(x, [-12, 0, 12, 0], "#a99c8c", 5);
          for (const e of [-13, 13]) ellipse(x, e, 0, 4.5, 4, "#a99c8c", 1.5);
          x.restore();
        });
      }
    } else if (theme === "violet") {
      fill("#1a0d30");
      slabs(128, ["#36205c", "#3b2364", "#311d54", "#402769"], 3, "rgba(210,160,255,0.13)", 9);
      blotches(45, ["rgba(170,80,255,0.16)", "rgba(10,0,25,0.45)"], 60, 170);
      speckle(900, ["rgba(220,180,255,0.1)", "rgba(0,0,0,0.25)"], 1, 3);
      cracks(12, "rgba(12,4,24,0.8)", 3);
      for (const [a, b, s] of [[270, 300, 130], [780, 760, 100]]) {
        x.save();
        x.translate(a, b);
        x.strokeStyle = "rgba(190,110,255,0.55)";
        x.shadowColor = "#b35cff";
        x.shadowBlur = 16;
        x.lineWidth = 4;
        for (const k of [1, 0.78]) {
          x.beginPath();
          x.arc(0, 0, s * k, 0, TAU);
          x.stroke();
        }
        x.beginPath();
        for (let i = 0; i <= 5; i++) {
          const an = i * 4 * Math.PI / 5 - Math.PI / 2;
          x[i ? "lineTo" : "moveTo"](Math.cos(an) * s * 0.78, Math.sin(an) * s * 0.78);
        }
        x.stroke();
        for (let i = 0; i < 14; i++) {
          x.rotate(TAU / 14);
          line(x, [s * 0.83, -4, s * 0.94, 0, s * 0.85, 5], "rgba(220,170,255,0.6)", 3);
        }
        x.restore();
      }
    } else if (theme === "future") {
      fill("#0b1122");
      slabs(256, ["#1c2947", "#1f2d4e", "#1a2541"], 3, "rgba(140,200,255,0.18)");
      for (let i = 0; i < 16; i++) {
        const a = i % 4 * 256 + 128, b = Math.floor(i / 4) * 256 + 128;
        const a2 = a + Math.floor(i / 4) % 2 * 128;
        wrap(a2, b, 140, (px, py) => {
          rrect(x, px - 92, py - 92, 184, 184, 14, null, 3, "rgba(8,12,26,0.6)");
          for (const dx of [-106, 106]) for (const dy of [-106, 106]) ellipse(x, px + dx, py + dy, 5, 5, "#40557f", 2, 0, "#0b1122");
        });
      }
      x.save();
      x.shadowColor = "#27e9ff";
      x.shadowBlur = 16;
      for (const b of [256, 768]) line(x, [-10, b, TILE + 10, b], "rgba(60,225,255,0.65)", 3);
      for (const a of [384]) line(x, [a, -10, a, TILE + 10], "rgba(255,70,210,0.4)", 3);
      x.restore();
      speckle(500, ["rgba(160,220,255,0.12)", "rgba(0,0,0,0.25)"], 1, 2.5);
    } else {
      fill("#33522f");
      blotches(150, ["rgba(86,130,58,0.55)", "rgba(22,48,30,0.55)", "rgba(140,150,60,0.25)"], 40, 140);
      blotches(14, ["rgba(124,92,56,0.75)"], 60, 130);
      for (let i = 0; i < 850; i++) {
        const a = R(0, TILE), b = R(0, TILE), col = r() > 0.5 ? "#5f8c3e" : "#26452a", h = R(6, 13);
        wrap(a, b, 20, (px, py) => line(x, [px - 5, py - h * 0.6, px, py, px + 1, py - h, px, py, px + 6, py - h * 0.7], col, 2.2));
      }
      for (let i = 0; i < 70; i++) {
        const a = R(0, TILE), b = R(0, TILE), col = ["#fff3c9", "#ff8fb1", "#ffd23f", "#b9d8ff"][Math.floor(r() * 4)];
        wrap(a, b, 12, (px, py) => {
          for (let k = 0; k < 5; k++) ellipse(x, px + Math.cos(k * TAU / 5) * 4, py + Math.sin(k * TAU / 5) * 4, 3, 3, col, 0);
          ellipse(x, px, py, 2.4, 2.4, "#d97f1a", 0);
        });
      }
      speckle(60, ["#77806f", "#8f9583", "#5c6358"], 4, 10);
    }
    return c;
  }
  var PROPS = {
    // urbain
    barrel(x) {
      rrect(x, -20, -52, 40, 52, 8, linear(x, -20, 0, 20, 0, [0, "#e2533f", 1, "#86202a"]), 3);
      ellipse(x, 0, -51, 20, 7, "#b93a36", 3);
      for (const y of [-36, -14]) line(x, [-19, y, 19, y], "#3d1018", 4);
      line(x, [-9, -30, -4, -20, 2, -28, 8, -19], "#fff", 2.5);
    },
    crates(x) {
      for (const [a, b, s] of [[-40, -40, 40], [2, -34, 34], [-22, -74, 34]]) {
        rrect(x, a, b, s, s, 4, linear(x, a, b, a + s, b + s, [0, "#b98247", 1, "#6f4425"]), 3);
        rrect(x, a + 5, b + 5, s - 10, s - 10, 2, null, 2.5, "#4c2d18");
        line(x, [a + 6, b + s - 6, a + s - 6, b + 6], "#4c2d18", 4);
      }
    },
    lamp(x) {
      x.fillStyle = radial(x, 18, -4, 75, [0, "rgba(255,215,120,0.38)", 1, "rgba(255,215,120,0)"]);
      x.fillRect(-57, -79, 150, 150);
      line(x, [-6, 0, -6, -130, 18, -138], INK, 10);
      line(x, [-6, 0, -6, -130, 18, -138], "#69667a", 5);
      rrect(x, 8, -142, 24, 12, 5, "#ffe49a", 3);
      rrect(x, -14, -10, 16, 10, 3, "#504d60", 3);
    },
    barrier(x) {
      poly(x, [-50, 0, -40, -34, 40, -34, 50, 0]);
      paint(x, "#b4b1bd", 3);
      for (let i = -2; i < 3; i++) {
        poly(x, [i * 16 - 2, -34, i * 16 + 8, -34, i * 16 - 2, -18, i * 16 - 12, -18]);
        paint(x, "#e8a92c", 0);
      }
      line(x, [8, -16, 14, -9, 10, -2], INK, 2);
    },
    // sombre
    deadtree(x) {
      const b = (a, c, d, e, w) => {
        line(x, [a, c, d, e], INK, w + 5);
        line(x, [a, c, d, e], "#3d2d34", w);
      };
      b(0, 0, -2, -60, 16);
      b(-2, -55, -30, -95, 9);
      b(-2, -55, 20, -110, 10);
      b(-22, -84, -46, -88, 4);
      b(12, -90, 40, -104, 5);
      b(20, -108, 12, -135, 4);
      b(-28, -92, -24, -118, 4);
    },
    tomb(x) {
      ellipse(x, 0, -2, 30, 8, "#30262c", 2);
      x.beginPath();
      x.roundRect(-20, -54, 40, 52, [20, 20, 2, 2]);
      paint(x, linear(x, -20, -50, 20, 0, [0, "#8b8590", 1, "#47424e"]), 3);
      line(x, [0, -42, 0, -22], "#2a2630", 5);
      line(x, [-8, -35, 8, -35], "#2a2630", 5);
    },
    skulls(x) {
      for (const [a, b, s] of [[-18, -9, 11], [14, -8, 10], [-1, -22, 13]]) {
        ellipse(x, a, b, s, s * 0.9, "#d9cfbb", 2.5);
        ellipse(x, a - s * 0.38, b, s * 0.25, s * 0.3, INK, 0);
        ellipse(x, a + s * 0.38, b, s * 0.25, s * 0.3, INK, 0);
      }
    },
    rock(x) {
      poly(x, [-42, 0, -32, -30, -8, -50, 14, -38, 26, -46, 44, -12, 38, 0]);
      paint(x, linear(x, -30, -50, 30, 0, [0, "#766a70", 1, "#322b33"]), 3);
      line(x, [-8, -48, 0, -24, -12, -6], "#28222a", 2.5);
      line(x, [16, -36, 22, -16], "#28222a", 2.5);
    },
    // violet
    crystals(x) {
      x.fillStyle = radial(x, 0, -20, 70, [0, "rgba(180,90,255,0.45)", 1, "rgba(180,90,255,0)"]);
      x.fillRect(-70, -90, 140, 140);
      for (const [a, h, w, ang] of [[-20, 48, 13, -0.45], [22, 56, 14, 0.35], [0, 84, 19, 0.02]]) {
        x.save();
        x.translate(a, 0);
        x.rotate(ang);
        poly(x, [-w, -4, -w, -h * 0.7, 0, -h, w, -h * 0.7, w, -4, 0, 4]);
        paint(x, linear(x, -w, -h, w, 0, [0, "#f1d4ff", 0.4, "#a855f7", 1, "#4c1d95"]), 3);
        line(x, [0, -h + 4, 0, 0], "rgba(255,255,255,0.5)", 2);
        x.restore();
      }
    },
    obelisk(x) {
      poly(x, [-18, 0, -13, -92, 0, -110, 13, -92, 18, 0]);
      paint(x, linear(x, -18, 0, 18, 0, [0, "#5a4685", 1, "#231640"]), 3);
      x.save();
      x.shadowColor = "#d58bff";
      x.shadowBlur = 10;
      line(x, [-5, -80, 5, -72, -4, -62, 5, -54], "#e3b0ff", 3);
      line(x, [0, -44, -6, -32, 6, -32, 0, -44, 0, -20], "#e3b0ff", 3);
      x.restore();
      rrect(x, -26, -10, 52, 12, 3, "#3a2a5e", 3);
    },
    brazier(x) {
      x.fillStyle = radial(x, 0, -45, 70, [0, "rgba(80,190,255,0.4)", 1, "rgba(80,190,255,0)"]);
      x.fillRect(-70, -115, 140, 140);
      line(x, [-12, 0, 0, -24, 12, 0], INK, 8);
      poly(x, [-22, -38, 22, -38, 13, -20, -13, -20]);
      paint(x, "#6b5a8f", 3);
      for (const [a, h, col] of [[-9, 30, "#4f7bff"], [9, 34, "#4f7bff"], [0, 48, "#63d8ff"], [0, 26, "#eaffff"]]) lock(x, a, -39, a * 0.4 + 3, -39 - h, 8, 6, col, 0);
    },
    pillar(x) {
      rrect(x, -24, -12, 48, 14, 3, "#55427c", 3);
      poly(x, [-17, -10, -17, -70, -8, -62, 0, -80, 8, -68, 17, -74, 17, -10]);
      paint(x, linear(x, -17, 0, 17, 0, [0, "#8d76ba", 1, "#3a2a5e"]), 3);
      for (const a of [-6, 6]) line(x, [a, -58, a, -16], "#3a2a5e", 3);
    },
    // futur
    pylon(x) {
      x.fillStyle = radial(x, 0, -80, 60, [0, "rgba(50,230,255,0.45)", 1, "rgba(50,230,255,0)"]);
      x.fillRect(-60, -140, 120, 120);
      poly(x, [-22, 0, -9, -68, 9, -68, 22, 0]);
      paint(x, linear(x, -20, 0, 20, 0, [0, "#8b9abf", 1, "#2c3552"]), 3);
      ellipse(x, 0, -80, 13, 13, radial(x, -3, -84, 16, [0, "#fff", 0.5, "#3ee8ff", 1, "#0b6c99"]), 3);
      ellipse(x, 0, -80, 23, 7, null, 2.5, -0.3, "#7ff3ff");
    },
    console(x) {
      rrect(x, -30, -40, 60, 40, 6, "#36426a", 3);
      poly(x, [-26, -40, -20, -66, 20, -66, 26, -40]);
      paint(x, "#1a2140", 3);
      line(x, [-14, -58, 6, -58], "#43f5c8", 3);
      line(x, [-16, -50, 14, -50], "#43d6f5", 3);
      for (let i = 0; i < 4; i++) ellipse(x, -18 + i * 12, -24, 3.4, 3.4, ["#ff4d8d", "#ffd23f", "#43f5c8", "#43d6f5"][i], 1.4);
    },
    container(x) {
      rrect(x, -55, -55, 110, 55, 5, linear(x, 0, -55, 0, 0, [0, "#c14a7a", 1, "#5d1f48"]), 3);
      rrect(x, -55, -68, 110, 14, 4, "#d9638f", 3);
      for (let i = -3; i <= 3; i++) line(x, [i * 14, -48, i * 14, -7], "#471535", 4);
      rrect(x, -20, -38, 40, 18, 3, "#f4e8ff", 2);
      line(x, [-12, -29, 12, -29], "#2a2342", 4);
    },
    battery(x) {
      rrect(x, -15, -48, 30, 48, 8, "#55648c", 3);
      rrect(x, -9, -40, 18, 30, 4, "#0f1730", 2);
      x.save();
      x.shadowColor = "#52ff9d";
      x.shadowBlur = 8;
      for (let i = 0; i < 3; i++) rrect(x, -6, -36 + i * 9, 12, 6, 2, "#52ff9d", 0);
      x.restore();
      rrect(x, -7, -55, 14, 8, 2, "#c9d4f0", 2.5);
    },
    // nature
    tree(x) {
      rrect(x, -10, -52, 20, 54, 5, "#6b4327", 3);
      line(x, [-3, -40, -2, -10], "#4a2c18", 3);
      for (const [a, b, s, col] of [[-30, -66, 27, "#2c6b38"], [30, -68, 28, "#2c6b38"], [0, -95, 38, "#3a8743"], [-12, -68, 27, "#43964a"], [18, -82, 24, "#4ea550"]]) ellipse(x, a, b, s, s * 0.9, col, 3);
      for (const [a, b] of [[-14, -108], [6, -114], [-30, -76], [24, -90]]) ellipse(x, a, b, 9, 5, "#79c763", 0, -0.4);
    },
    bush(x) {
      for (const [a, b, s] of [[-22, -14, 18], [22, -14, 18], [0, -24, 24]]) ellipse(x, a, b, s, s * 0.85, "#3c8a42", 3);
      for (const [a, b] of [[-18, -22], [4, -34], [20, -18], [-2, -14]]) ellipse(x, a, b, 5, 5, "#ff7ea8", 1.8);
    },
    boulder(x) {
      ellipse(x, 0, -24, 38, 26, linear(x, -20, -50, 20, 0, [0, "#a9ad9f", 1, "#555a50"]), 3);
      x.beginPath();
      x.ellipse(-4, -40, 30, 13, -0.05, 0, TAU);
      paint(x, "#5f9a46", 2.5);
      line(x, [10, -26, 18, -14, 14, -6], "#3f443b", 2.5);
    },
    stump(x) {
      poly(x, [-30, 2, -19, -8, -20, -32, 20, -32, 19, -8, 32, 2]);
      paint(x, "#73492a", 3);
      ellipse(x, 0, -32, 20, 9, "#d4a66c", 3);
      ellipse(x, 0, -32, 11, 5, null, 1.8, 0, "#8a5c32");
    },
    mushrooms(x) {
      for (const [a, h, s] of [[-16, 16, 13], [16, 12, 11], [2, 28, 18]]) {
        rrect(x, a - s * 0.3, -h, s * 0.6, h, 3, "#f0e4c8", 2.5);
        x.beginPath();
        x.ellipse(a, -h, s, s * 0.75, 0, Math.PI, TAU);
        x.closePath();
        paint(x, "#e2574c", 2.5);
        ellipse(x, a - s * 0.3, -h - s * 0.35, 2.6, 2.2, "#fff5e0", 0);
      }
    }
  };
  function buildProp(id) {
    const c = makeCanvas(300, 340);
    const x = c.getContext("2d");
    x.translate(150, 250);
    x.scale(1.5, 1.5);
    PROPS[id](x);
    return c;
  }
  function gem(x, col, light, s) {
    x.save();
    x.shadowColor = col;
    x.shadowBlur = 10;
    poly(x, [0, -s * 1.25, s, 0, 0, s * 1.25, -s, 0]);
    paint(x, col, 2.5);
    x.restore();
    poly(x, [0, -s * 1.25, s, 0, 0, 0]);
    paint(x, light, 0);
    poly(x, [0, -s * 0.5, s * 0.4, 0, 0, s * 0.5, -s * 0.4, 0]);
    paint(x, "#fff", 0);
  }
  var ICONS = {
    gem1: (x) => gem(x, "#38bdf8", "#a8e6ff", 14),
    gem2: (x) => gem(x, "#34d399", "#b4fbdc", 18),
    gem3: (x) => gem(x, "#f43f8e", "#ffc2dd", 23),
    coin: (x) => {
      ellipse(x, 0, 0, 22, 22, linear(x, -20, -20, 20, 20, [0, "#fff0a0", 0.5, "#f6b91f", 1, "#b26b08"]), 3.5);
      ellipse(x, 0, 0, 15, 15, null, 2, 0, "#a2620a");
      poly(x, [-9, 6, -10, -6, -4, -1, 0, -9, 4, -1, 10, -6, 9, 6]);
      paint(x, "#fff3b8", 2, "#9a5a05");
    },
    potion: (x) => {
      rrect(x, -6, -26, 12, 14, 3, "#d9c9ef", 3);
      ellipse(x, 0, 4, 19, 19, "#e9e1fb", 3.5);
      ellipse(x, 0, 7, 14, 13, "#ff3d68", 0);
      rrect(x, -8, -31, 16, 8, 3, "#a66a3a", 3);
      line(x, [-10, -2, -6, -8], "#fff", 3);
      line(x, [-5, 8, 5, 8], "#fff", 4);
      line(x, [0, 3, 0, 13], "#fff", 4);
    },
    magnetItem: (x) => ICONS.magnet(x),
    bombItem: (x) => ICONS.bomb(x),
    chest: (x) => {
      rrect(x, -27, -6, 54, 28, 5, linear(x, 0, -6, 0, 22, [0, "#a8602c", 1, "#5c2f12"]), 3.5);
      x.beginPath();
      x.roundRect(-27, -25, 54, 21, [16, 16, 2, 2]);
      paint(x, "#c4762f", 3.5);
      for (const a of [-17, 17]) rrect(x, a - 4, -24, 8, 45, 2, "#f6c443", 2.5);
      rrect(x, -7, -10, 14, 15, 3, "#ffe27a", 2.5);
      ellipse(x, 0, -3, 2.6, 2.6, INK, 0);
    },
    /* armes */
    slash: (x) => {
      for (const [w, c] of [[1, INK], [0.78, "#c9b6ff"], [0.4, "#fff"]]) {
        x.beginPath();
        x.arc(-4, 4, 24, -2.2, 1.2);
        x.quadraticCurveTo(4 + 12 * w, -2 - 6 * w, Math.cos(-2.2) * 24 - 4, Math.sin(-2.2) * 24 + 4);
        x.closePath();
        x.save();
        x.translate((1 - w) * 7, -(1 - w) * 3);
        x.scale(0.4 + w * 0.6, 0.4 + w * 0.6);
        paint(x, c, w === 1 ? 5 : 0);
        x.restore();
      }
    },
    blade: (x) => {
      x.rotate(0.75);
      poly(x, [0, -29, 7, -18, 6, 9, -6, 9, -7, -18]);
      paint(x, linear(x, -7, 0, 7, 0, [0, "#fff", 0.5, "#bcd3ff", 1, "#6a7fc4"]), 3);
      line(x, [0, -22, 0, 6], "#55e6ff", 2.5);
      rrect(x, -13, 8, 26, 7, 3, "#f1b73c", 3);
      rrect(x, -4, 15, 8, 12, 2, "#6d3b27", 3);
      ellipse(x, 0, 29, 4.5, 4.5, "#f1b73c", 2.5);
    },
    bolt: (x) => {
      x.rotate(-0.7);
      lock(x, 2, 0, -30, 0, 10, 0, "#7a4dff", 2.5);
      lock(x, 0, -6, -22, -12, 4, -3, "#54d8ff", 1.5);
      ellipse(x, 8, 0, 16, 14, radial(x, 11, -3, 19, [0, "#fff", 0.4, "#79e7ff", 1, "#4c5bff"]), 3);
    },
    lightning: (x) => {
      poly(x, [4, -30, -17, 4, -2, 4, -9, 30, 19, -8, 4, -8, 14, -30]);
      paint(x, linear(x, 0, -30, 0, 30, [0, "#fffbd0", 1, "#ffb100"]), 3.5);
    },
    bomb: (x) => {
      ellipse(x, -2, 5, 20, 20, radial(x, -9, -3, 30, [0, "#8d86a8", 0.5, "#3a3550", 1, "#15121f"]), 3.5);
      rrect(x, 3, -21, 14, 10, 3, "#a7a0bd", 3);
      line(x, [11, -20, 16, -29, 24, -24], "#d9b97a", 3);
      poly(x, [24, -32, 26, -26, 31, -24, 26, -22, 24, -16, 22, -22, 17, -24, 22, -26]);
      paint(x, "#ffd23a", 1.5);
      line(x, [-14, 0, -9, -8], "#fff", 3);
    },
    orb: (x) => {
      ellipse(x, 0, 0, 22, 22, radial(x, -6, -6, 30, [0, "#fff", 0.35, "#ff7af0", 1, "#5b13a8"]), 3.5);
      ellipse(x, 0, 0, 30, 10, null, 3, -0.45, "#ffd0fa");
    },
    laser: (x) => {
      x.rotate(-0.78);
      rrect(x, -2, -6, 36, 12, 6, "#ff3d71", 3);
      rrect(x, 0, -2.5, 32, 5, 2.5, "#ffe3ee", 0);
      rrect(x, -28, -11, 28, 22, 6, "#c8d0ea", 3);
      rrect(x, -22, 9, 11, 14, 3, "#4a5275", 3);
      ellipse(x, -14, 0, 6, 6, "#43e9ff", 2);
    },
    wave: (x) => {
      for (const [r, c] of [[28, "#3aa8ff"], [19, "#8fe3ff"], [10, "#ffffff"]]) {
        ellipse(x, 0, 0, r, r, null, 8, 0, INK);
        ellipse(x, 0, 0, r, r, null, 4, 0, c);
      }
    },
    ricochet: (x) => {
      for (let i = 0; i < 6; i++) {
        x.rotate(TAU / 6);
        poly(x, [10, -10, 30, -8, 16, 5]);
        paint(x, "#b9ffd9", 2.5);
      }
      ellipse(x, 0, 0, 17, 17, "#17b978", 3.5);
      ellipse(x, 0, 0, 7, 7, "#eafff4", 2.5);
    },
    /* passifs */
    power: (x) => {
      rrect(x, -18, -10, 36, 28, 9, "#ff5a4d", 3.5);
      for (let i = 0; i < 4; i++) rrect(x, -19 + i * 9.6, -22, 9, 18, 4.5, "#ff7d5f", 3);
      rrect(x, -22, -2, 26, 11, 5.5, "#ff7d5f", 3);
      rrect(x, -13, 18, 26, 10, 3, "#ffd23f", 3);
    },
    haste: (x) => {
      ellipse(x, 0, 2, 23, 23, "#f4f0ff", 4);
      rrect(x, -5, -29, 10, 8, 2, "#f1b73c", 3);
      line(x, [0, 2, 0, -13], INK, 4);
      line(x, [0, 2, 11, 8], "#e5336a", 4);
      ellipse(x, 0, 2, 3, 3, INK, 0);
    },
    multi: (x) => {
      for (const [a, b, c] of [[-16, 8, "#54d8ff"], [16, 8, "#ff6df2"], [0, -13, "#ffd23f"]]) {
        ellipse(x, a, b, 12, 12, c, 3.5);
        ellipse(x, a - 3, b - 4, 3.5, 3, "#fff", 0);
      }
    },
    area: (x) => {
      ellipse(x, 0, 0, 13, 13, radial(x, -3, -3, 16, [0, "#fff", 1, "#a855f7"]), 3);
      for (let i = 0; i < 4; i++) {
        x.rotate(TAU / 4);
        poly(x, [19, -9, 30, 0, 19, 9]);
        paint(x, "#d7a6ff", 3);
      }
    },
    boots: (x) => {
      poly(x, [-12, -24, 6, -24, 7, -2, 24, 6, 25, 19, -13, 19]);
      paint(x, "#3aa8ff", 3.5);
      rrect(x, -15, 17, 42, 8, 4, "#f4f4f4", 3);
      for (const b of [-14, -5, 4]) line(x, [-28, b, -18, b], "#bdf0ff", 3.5);
      line(x, [-6, -12, 3, -12], "#fff", 3);
    },
    heart: (x) => {
      x.beginPath();
      x.moveTo(0, 24);
      x.bezierCurveTo(-38, -2, -20, -34, 0, -13);
      x.bezierCurveTo(20, -34, 38, -2, 0, 24);
      paint(x, linear(x, -20, -20, 20, 20, [0, "#ff8fab", 1, "#d11149"]), 3.5);
      ellipse(x, -11, -10, 5, 4, "#fff", 0, -0.6);
    },
    magnet: (x) => {
      x.beginPath();
      x.arc(0, 2, 23, 0, Math.PI);
      x.lineTo(-23, -20);
      x.lineTo(-9, -20);
      x.lineTo(-9, 2);
      x.arc(0, 2, 9, Math.PI, 0, true);
      x.lineTo(9, -20);
      x.lineTo(23, -20);
      x.closePath();
      paint(x, "#ef3f56", 3.5);
      for (const a of [-23, 9]) rrect(x, a, -24, 14, 11, 1, "#e8ecf6", 3);
    },
    armor: (x) => {
      poly(x, [0, -27, 24, -18, 20, 10, 0, 27, -20, 10, -24, -18]);
      paint(x, linear(x, -24, -27, 24, 27, [0, "#dfe7ff", 1, "#5a6a9c"]), 3.5);
      poly(x, [0, -16, 13, -10, 11, 7, 0, 16, -11, 7, -13, -10]);
      paint(x, "#3552a8", 2.5);
      line(x, [0, -10, 0, 9], "#ffd23f", 4);
    },
    lens: (x) => {
      line(x, [8, 9, 24, 25], INK, 13);
      line(x, [8, 9, 24, 25], "#9a6a3a", 7);
      ellipse(x, -5, -5, 20, 20, radial(x, -11, -11, 27, [0, "#fff", 0.5, "#7fe9ff", 1, "#2776b8"]), 5);
      ellipse(x, -5, -5, 20, 20, null, 2, 0, "#f1c65a");
    }
  };
  function buildIcon(id) {
    const c = makeCanvas(80, 80);
    const x = c.getContext("2d");
    x.translate(40, 40);
    ICONS[id](x);
    return id.startsWith("gem") ? c : outlined(c, 1.5);
  }
  var ICON_IDS = Object.keys(ICONS);
  var PROP_IDS = Object.keys(PROPS);

  // src/game/assets.js
  var cache = /* @__PURE__ */ new Map();
  var memo = (key2, fn) => {
    if (!cache.has(key2)) cache.set(key2, fn());
    return cache.get(key2);
  };
  var heroSheet = (id) => memo("h:" + id, () => buildHeroSheet(id));
  var monster = (id) => memo("m:" + id, () => buildMonsterSheet(id));
  var ground = (id) => memo("g:" + id, () => buildGround(id));
  var prop = (id) => memo("p:" + id, () => buildProp(id));
  var icon = (id) => memo("i:" + id, () => buildIcon(id));
  var iconURL = (id) => memo("iu:" + id, () => icon(id).toDataURL());
  var glow = (color) => memo("gl:" + color, () => {
    const c = makeCanvas(64, 64);
    const x = c.getContext("2d");
    x.fillStyle = radial(x, 32, 32, 32, [0, "#ffffff", 0.25, color, 1, "rgba(0,0,0,0)"]);
    x.fillRect(0, 0, 64, 64);
    return c;
  });
  async function preload() {
    const dir = window.__ASSET_DIR__;
    if (dir === void 0) return;
    const load2 = (src) => new Promise((res) => {
      const img2 = new Image();
      img2.onload = () => res(img2);
      img2.onerror = () => res(null);
      img2.src = src;
    });
    await Promise.all([
      ...Object.keys(LOOKS).map(async (id) => {
        const img2 = await load2(`${dir}sprites/heroes/${id}.webp`);
        if (img2) cache.set("h:" + id, img2);
      }),
      ...Object.keys(LOOKS).map(async (id) => {
        const img2 = await load2(`${dir}portraits/${id}.webp`);
        if (img2) portraitImages.set(id, img2);
      }),
      ...Object.keys(MONSTERS).map(async (id) => {
        const img2 = await load2(`${dir}sprites/monsters/${id}.webp`);
        if (!img2) return;
        const m = MONSTERS[id];
        const s = m.res || 2;
        const frames = m.frames || 6;
        cache.set("m:" + id, { sheet: img2, flash: tint(img2, "#ffffff"), frames, w: m.w * s, h: m.h * s, s, footY: m.h * s - 8 * s });
      })
    ]);
  }

  // src/game/sfx.js
  var RATE = 22050;
  function synth(dur, fn) {
    const n = Math.floor(RATE * dur);
    const out = new Float32Array(n);
    let phase = 0;
    let seed = 7;
    let lp = 0;
    const noise = () => {
      seed = seed * 16807 % 2147483647;
      return seed / 2147483647 * 2 - 1;
    };
    const osc = (freq, type = "sine") => {
      phase += freq / RATE;
      const p = phase % 1;
      if (type === "square") return p < 0.5 ? 0.6 : -0.6;
      if (type === "saw") return p * 2 - 1;
      if (type === "tri") return Math.abs(p * 4 - 2) - 1;
      return Math.sin(p * Math.PI * 2);
    };
    const low = (v, k) => lp += (v - lp) * k;
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      out[i] = fn(t, t / dur, osc, noise, low) * Math.min(1, i / 60);
    }
    return out;
  }
  var notes = (list, step2, type) => (t, u, osc) => osc(list[Math.min(list.length - 1, Math.floor(t / step2))], type) * (1 - u) * 0.5;
  var SFX = {
    slash: () => synth(0.18, (t, u, o, n, low) => low(n(), 0.5 - u * 0.4) * Math.sin(u * Math.PI) * 0.7),
    shoot: () => synth(0.1, (t, u, o) => o(900 - u * 600, "square") * (1 - u) * 0.25),
    zap: () => synth(0.22, (t, u, o, n) => (n() * 0.5 + o(1400 - u * 1200, "saw") * 0.5) * (1 - u) ** 2 * 0.6),
    boom: () => synth(0.45, (t, u, o, n, low) => (low(n(), 0.12) * 1.6 + o(90 - u * 60) * 0.7) * (1 - u) ** 2),
    laser: () => synth(0.3, (t, u, o) => o(300 + Math.sin(t * 90) * 80 + u * 500, "saw") * (1 - u) * 0.3),
    wave: () => synth(0.4, (t, u, o) => o(220 - u * 150, "tri") * (1 - u) * 0.8),
    hit: () => synth(0.06, (t, u, o, n) => (o(240 - u * 140, "tri") + n() * 0.3) * (1 - u) * 0.35),
    hurt: () => synth(0.25, (t, u, o, n) => (o(180 - u * 100, "square") * 0.6 + n() * 0.2) * (1 - u) * 0.6),
    gem: () => synth(0.09, (t, u, o) => o(t < 0.035 ? 1100 : 1650) * (1 - u) * 0.3),
    coin: () => synth(0.18, notes([990, 1320], 0.06, "square")),
    levelup: () => synth(0.55, notes([523, 659, 784, 1046, 1318], 0.09, "tri")),
    evolve: () => synth(1, notes([392, 523, 659, 784, 1046, 1318, 1568], 0.11, "square")),
    boss: () => synth(1.2, (t, u, o, n, low) => (o(70 + Math.sin(t * 22) * 10, "saw") * 0.6 + low(n(), 0.05)) * Math.sin(u * Math.PI)),
    win: () => synth(1.4, notes([523, 523, 523, 698, 659, 784, 1046, 1046, 1046], 0.13, "square")),
    lose: () => synth(1.2, notes([392, 370, 330, 262, 196, 196], 0.18, "tri")),
    click: () => synth(0.05, (t, u, o) => o(700, "tri") * (1 - u) * 0.4)
  };

  // src/game/save.js
  var KEY = "survivor-bvl42-v1";
  var fresh = () => ({
    coins: 0,
    owned: ROSTER.filter((r) => r.price === 0).map((r) => r.id),
    selected: "bvl42",
    arena: "urban",
    unlocked: ["urban"],
    meta: {},
    stats: { runs: 0, wins: 0, kills: 0, bosses: 0, time: 0, bestTime: 0, bestLevel: 0, coinsTotal: 0, evolutions: 0 },
    history: [],
    settings: { music: 0.5, sfx: 0.7, shake: true, numbers: true },
    seenIntro: false
  });
  var save = load();
  function load() {
    const base = fresh();
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!raw) return base;
      return {
        ...base,
        ...raw,
        stats: { ...base.stats, ...raw.stats },
        settings: { ...base.settings, ...raw.settings },
        owned: [.../* @__PURE__ */ new Set([...base.owned, ...raw.owned || []])],
        unlocked: (raw.unlocked || base.unlocked).filter((id) => ARENAS.some((a) => a.id === id))
      };
    } catch {
      return base;
    }
  }
  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(save));
    } catch {
    }
  }
  function resetSave() {
    const settings = save.settings;
    save = { ...fresh(), settings, seenIntro: true };
    persist();
  }

  // src/game/audio.js
  var ctx = null;
  var musicGain = null;
  var buffers = {};
  var last = {};
  var timer = null;
  var mood = "menu";
  var step = 0;
  var nextTime = 0;
  function unlockAudio() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    musicGain = ctx.createGain();
    musicGain.connect(ctx.destination);
    setMusicVolume();
    for (const [name, make] of Object.entries(SFX)) {
      const data = make();
      const buf = ctx.createBuffer(1, data.length, RATE);
      buf.getChannelData(0).set(data);
      buffers[name] = buf;
      if (window.__ASSET_DIR__ && location.protocol !== "file:") {
        fetch(`${window.__ASSET_DIR__}sounds/${name}.wav`).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => buffers[name] = b).catch(() => {
        });
      }
    }
    nextTime = ctx.currentTime + 0.1;
    timer ?? (timer = setInterval(schedule, 60));
  }
  function play(name, vol = 1) {
    if (!ctx || !buffers[name] || save.settings.sfx <= 0) return;
    const now = ctx.currentTime;
    if (now - (last[name] || 0) < 0.05) return;
    last[name] = now;
    const src = ctx.createBufferSource();
    src.buffer = buffers[name];
    const g = ctx.createGain();
    g.gain.value = vol * save.settings.sfx * 0.6;
    src.connect(g).connect(ctx.destination);
    src.start();
  }
  function setMusicVolume() {
    if (musicGain) musicGain.gain.value = save.settings.music * 0.22;
  }
  var setMood = (m) => mood = m;
  var midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  var CHORDS = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]];
  function tone(freq, time, dur, type, vol, cut) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = cut;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(1e-4, time);
    g.gain.exponentialRampToValueAtTime(vol, time + 0.012);
    g.gain.exponentialRampToValueAtTime(1e-4, time + dur);
    o.connect(f).connect(g).connect(musicGain);
    o.start(time);
    o.stop(time + dur + 0.05);
  }
  function drum(time, kind) {
    if (kind === "kick") {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(150, time);
      o.frequency.exponentialRampToValueAtTime(40, time + 0.14);
      g.gain.setValueAtTime(0.9, time);
      g.gain.exponentialRampToValueAtTime(1e-3, time + 0.18);
      o.connect(g).connect(musicGain);
      o.start(time);
      o.stop(time + 0.2);
    } else {
      tone(kind === "snare" ? 190 : 6e3, time, kind === "snare" ? 0.12 : 0.03, kind === "snare" ? "sawtooth" : "square", kind === "snare" ? 0.25 : 0.05, 9e3);
    }
  }
  function schedule() {
    if (!ctx || ctx.state !== "running") return;
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
    const bpm = mood === "boss" ? 138 : mood === "game" ? 116 : 84;
    const s16 = 60 / bpm / 4;
    while (nextTime < ctx.currentTime + 0.25) {
      const bar = Math.floor(step / 16) % 4;
      const i = step % 16;
      const ch = CHORDS[bar];
      if (i === 0) for (const n of ch.slice(1)) tone(midi(n), nextTime, s16 * 15, "triangle", 0.16, 1800);
      if (i % (mood === "menu" ? 8 : 2) === 0) tone(midi(ch[0] - (mood === "boss" && i % 4 === 2 ? -12 : 0)), nextTime, s16 * 1.8, "sawtooth", 0.28, 500);
      const arp = [1, 2, 3, 2, 1, 3, 2, 3];
      if (i % 2 === 0) tone(midi(ch[arp[i / 2 % 8]] + 12), nextTime, s16 * 1.5, "square", mood === "menu" ? 0.06 : 0.08, 2600);
      if (mood !== "menu") {
        if (i % 4 === 0) drum(nextTime, "kick");
        if (i % 8 === 4) drum(nextTime, "snare");
        if (i % 2 === 1 || mood === "boss") drum(nextTime, "hat");
      }
      nextTime += s16;
      step++;
    }
  }

  // src/game/weapons.js
  var angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function updateWeapons(g, dt) {
    const p = g.player;
    for (const w of g.weapons) {
      const def = WEAPONS[w.id];
      w.timer -= dt;
      if (w.id === "blade") {
        updateBlades(g, w, dt);
        continue;
      }
      if (w.timer > 0) continue;
      const fired = FIRE[w.id](g, w, def.dmg * p.stats.dmg * (1 + 0.25 * (w.lvl - 1)) * (w.evo ? 1.5 : 1));
      let cd = def.cd * p.stats.cd * (1 - 0.06 * (w.lvl - 1));
      if (w.evo) cd *= w.id === "bolt" ? 0.34 : 0.75;
      w.timer = fired === false ? 0.15 : cd;
    }
  }
  var FIRE = {
    slash(g, w, dmg) {
      const p = g.player;
      const target = g.nearest(p.x, p.y, 260);
      const base = target ? Math.atan2(target.y - p.y, target.x - p.x) : p.face;
      const r = (w.evo ? 195 : 132 + w.lvl * 6) * p.stats.area;
      const dirs = w.evo ? [0, Math.PI / 2, Math.PI, -Math.PI / 2] : w.lvl >= 3 ? [0, Math.PI] : [0];
      if (w.lvl >= 5 && !w.evo) dirs.push(Math.PI / 2);
      for (let i = 0; i < p.stats.extra && !w.evo; i++) dirs.push((i ? -1 : 1) * 1.6 + Math.PI);
      for (const d of dirs) {
        const a = base + d;
        g.fx.push({ type: "slash", a, r, t: 0, dur: 0.28, color: p.color, flip: Math.random() < 0.5 });
        g.forNear(p.x, p.y, r + 60, (e) => {
          const dd = Math.hypot(e.x - p.x, e.y - p.y);
          if (dd < r + e.r && (dd < e.r + 26 || Math.abs(angDiff(Math.atan2(e.y - p.y, e.x - p.x), a)) < 1.15)) {
            g.hurtEnemy(e, dmg, Math.cos(a) * 160, Math.sin(a) * 160);
            if (w.evo && ++w.leech >= 14) {
              w.leech = 0;
              g.heal(2);
            }
          }
        });
      }
      g.playerAttack(base);
      play("slash", 0.5);
    },
    bolt(g, w, dmg) {
      const p = g.player;
      const targets = g.nearestMany(p.x, p.y, 460, 6);
      if (!targets.length) return false;
      const n = (w.evo ? 3 : 1 + Math.floor((w.lvl - 1) / 2)) + p.stats.extra;
      for (let i = 0; i < n; i++) {
        const t = targets[i % targets.length];
        const a = Math.atan2(t.y - p.y + 16, t.x - p.x) + (i >= targets.length ? rand(-0.3, 0.3) : 0) + (w.evo ? rand(-0.09, 0.09) : 0);
        const s = 520 * p.stats.proj;
        g.shots.push({ kind: "bolt", x: p.x, y: p.y - 20, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: w.evo ? 11 : 8, dmg, life: 1.1, pierce: w.evo ? 3 : w.lvl >= 4 ? 1 : 0, hit: /* @__PURE__ */ new Set(), color: w.evo ? "#c77dff" : "#46d7ff" });
      }
      g.playerAttack(Math.atan2(targets[0].y - p.y, targets[0].x - p.x));
      play("shoot", 0.35);
    },
    lightning(g, w, dmg) {
      const p = g.player;
      const vis = g.visibleEnemies();
      if (!vis.length) return false;
      const n = (w.evo ? 5 : 1 + Math.floor(w.lvl / 2)) + p.stats.extra;
      for (let i = 0; i < n; i++) {
        const e = pick(vis);
        const R = (w.evo ? 66 : 42) * p.stats.area;
        g.fx.push({ type: "bolt", x: e.x, y: e.y, t: 0, dur: 0.24, seed: rand(1e3), color: w.evo ? "#ffd23f" : "#8fd4ff", r: R });
        g.explode(e.x, e.y, R, dmg, 40);
        if (w.evo) {
          let from = e;
          for (let k = 0; k < 3; k++) {
            const next = g.nearest(from.x, from.y, 180, from);
            if (!next) break;
            g.fx.push({ type: "arc", x: from.x, y: from.y - 16, x2: next.x, y2: next.y - 16, t: 0, dur: 0.2, seed: rand(1e3), color: "#ffe680" });
            g.hurtEnemy(next, dmg * 0.6);
            from = next;
          }
        }
      }
      g.shake(w.evo ? 4 : 2);
      play("zap", 0.5);
    },
    bomb(g, w, dmg) {
      const p = g.player;
      const vis = g.visibleEnemies();
      if (!vis.length) return false;
      const n = 1 + Math.floor(w.lvl / 3) + p.stats.extra;
      for (let i = 0; i < n; i++) {
        const e = pick(vis);
        g.lobs.push({ x0: p.x, y0: p.y - 30, x1: e.x + rand(-20, 20), y1: e.y + rand(-20, 20), t: 0, dur: 0.62, r: (w.evo ? 130 : 64 + w.lvl * 6) * p.stats.area, dmg, evo: w.evo });
      }
    },
    orb(g, w, dmg) {
      const p = g.player;
      const t = g.nearest(p.x, p.y, 500);
      const base = t ? Math.atan2(t.y - p.y, t.x - p.x) : p.face;
      const n = (w.evo ? 1 : w.lvl >= 4 ? 2 : 1) + p.stats.extra;
      for (let i = 0; i < n; i++) {
        const a = base + i / n * TAU;
        const s = (w.evo ? 55 : 130) * p.stats.proj;
        g.shots.push({ kind: w.evo ? "hole" : "orb", x: p.x, y: p.y - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (w.evo ? 52 : 20 + w.lvl * 2) * p.stats.area, dmg, life: (w.evo ? 3.6 : 2.6) * p.stats.proj, pierce: 999, tick: 0, color: "#d94bff" });
      }
      play("wave", 0.3);
    },
    laser(g, w, dmg) {
      const p = g.player;
      const t = g.nearest(p.x, p.y, 420);
      if (!t) return false;
      const base = Math.atan2(t.y - p.y, t.x - p.x);
      const n = w.evo ? 6 : 1 + (w.lvl >= 3 ? 1 : 0) + (w.lvl >= 5 ? 1 : 0) + p.stats.extra;
      const colors = ["#ff3d71", "#ffb01e", "#f9f871", "#2ee6a8", "#38bdf8", "#b46bff"];
      for (let i = 0; i < n; i++) {
        g.beams.push({ a: base + i / n * TAU, spin: w.evo ? 1.5 : 0, len: (420 + w.lvl * 20) * p.stats.area, w: (13 + w.lvl * 2) * (w.evo ? 0.7 : 1), t: 0, dur: (w.evo ? 1.5 : 0.32) * p.stats.proj, dmg, hit: /* @__PURE__ */ new Map(), color: w.evo ? colors[i] : "#ff3d71" });
      }
      g.playerAttack(base);
      play("laser", 0.45);
    },
    wave(g, w, dmg) {
      const p = g.player;
      const R = (140 + w.lvl * 18) * p.stats.area * (w.evo ? 1.4 : 1);
      const n = w.evo ? 3 : 1;
      for (let i = 0; i < n; i++) g.rings.push({ x: p.x, y: p.y, t: -i * 0.22, dur: 0.45, r: R * (1 - i * 0.12), dmg, hit: /* @__PURE__ */ new Set(), stun: w.evo ? 0.8 : 0, color: w.evo ? "#ffb347" : "#6fd6ff" });
      g.shake(w.evo ? 5 : 2);
      play("wave", 0.6);
    },
    ricochet(g, w, dmg) {
      const p = g.player;
      const t = g.nearest(p.x, p.y, 460);
      if (!t) return false;
      const n = 1 + Math.floor(w.lvl / 3) + p.stats.extra;
      const base = Math.atan2(t.y - p.y, t.x - p.x);
      for (let i = 0; i < n; i++) {
        const a = base + (i - (n - 1) / 2) * 0.35;
        const s = 430 * p.stats.proj;
        g.shots.push({ kind: w.evo ? "comet" : "disc", x: p.x, y: p.y - 14, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: w.evo ? 18 : 12, dmg, life: w.evo ? 4 : 2.2, pierce: 999, bounces: w.evo ? 16 : 2 + w.lvl, hit: /* @__PURE__ */ new Set(), color: w.evo ? "#ffdd55" : "#3dffa8" });
      }
      play("shoot", 0.4);
    }
  };
  function updateBlades(g, w, dt) {
    const p = g.player;
    w.spin = (w.spin || 0) + dt * (w.evo ? 3.6 : 3) * p.stats.proj;
    if (w.evo) w.active = 99;
    else if (w.active > 0) {
      w.active -= dt;
      if (w.active <= 0) w.timer = WEAPONS.blade.cd * 0.55 * p.stats.cd * (1 - 0.08 * (w.lvl - 1));
    } else if (w.timer <= 0) {
      w.active = (2.6 + w.lvl * 0.35) * p.stats.proj;
      play("slash", 0.35);
    }
    w.count = w.evo ? 8 + p.stats.extra : 1 + Math.ceil(w.lvl / 2) + p.stats.extra;
    w.radius = (w.evo ? 118 : 82 + w.lvl * 3) * p.stats.area;
    if (w.active <= 0) return;
    const dmg = WEAPONS.blade.dmg * p.stats.dmg * (1 + 0.25 * (w.lvl - 1)) * (w.evo ? 1.7 : 1);
    for (let i = 0; i < w.count; i++) {
      const a = w.spin + i / w.count * TAU;
      const x = p.x + Math.cos(a) * w.radius;
      const y = p.y - 16 + Math.sin(a) * w.radius;
      g.forNear(x, y, 60, (e) => {
        if (g.time < (e.bladeT || 0)) return;
        if (dist2(x, y, e.x, e.y - 14) < (e.r + 17) ** 2) {
          e.bladeT = g.time + 0.36;
          g.hurtEnemy(e, dmg, Math.cos(a) * 120, Math.sin(a) * 120);
        }
      });
    }
  }
  function updateShots(g, dt) {
    const p = g.player;
    for (const s of g.shots) {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.kind === "orb" || s.kind === "hole") {
        s.tick -= dt;
        if (s.kind === "hole") {
          g.forNear(s.x, s.y, 170, (e) => {
            if (e.boss) return;
            const d = Math.hypot(s.x - e.x, s.y - e.y) || 1;
            e.x += (s.x - e.x) / d * 150 * dt;
            e.y += (s.y - e.y) / d * 150 * dt;
          });
        }
        if (s.tick <= 0) {
          s.tick = 0.28;
          g.forNear(s.x, s.y, s.r + 60, (e) => {
            if (dist2(s.x, s.y, e.x, e.y - 12) < (s.r + e.r) ** 2) g.hurtEnemy(e, s.dmg);
          });
        }
        continue;
      }
      g.forNear(s.x, s.y + 14, s.r + 60, (e) => {
        if (s.life <= 0 || s.hit.has(e.uid)) return;
        if (dist2(s.x, s.y, e.x, e.y - 14) > (s.r + e.r) ** 2) return;
        s.hit.add(e.uid);
        g.hurtEnemy(e, s.dmg, s.vx * 0.18, s.vy * 0.18);
        g.burst(s.x, s.y, s.color, 3, 90);
        if (s.bounces !== void 0) {
          if (s.bounces-- <= 0) s.life = 0;
          else {
            const next = g.nearest(e.x, e.y, 320, e, s.hit);
            const a = next ? Math.atan2(next.y - 14 - s.y, next.x - s.x) : rand(TAU);
            const v = Math.hypot(s.vx, s.vy);
            s.vx = Math.cos(a) * v;
            s.vy = Math.sin(a) * v;
            if (s.hit.size > 5) s.hit = /* @__PURE__ */ new Set([e.uid]);
          }
        } else if (s.pierce-- <= 0) s.life = 0;
      });
    }
    g.shots = g.shots.filter((s) => s.life > 0);
    for (const l of g.lobs) {
      l.t += dt;
      if (l.t < l.dur) continue;
      g.explode(l.x1, l.y1, l.r, l.dmg, 200);
      g.boom(l.x1, l.y1, l.r, l.evo ? "#ff5adf" : "#ff9a2e");
      if (l.evo && !l.child) {
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * TAU;
          g.newLobs.push({ x0: l.x1, y0: l.y1, x1: l.x1 + Math.cos(a) * 130, y1: l.y1 + Math.sin(a) * 130, t: 0, dur: 0.4, r: 60 * p.stats.area, dmg: l.dmg * 0.45, child: true, evo: true });
        }
      }
      play("boom", 0.6);
    }
    g.lobs = g.lobs.filter((l) => l.t < l.dur).concat(g.newLobs);
    g.newLobs = [];
    for (const b of g.beams) {
      b.t += dt;
      b.a += b.spin * dt;
      const cx = Math.cos(b.a), cy = Math.sin(b.a);
      for (const e of g.enemies) {
        const dx = e.x - p.x, dy = e.y - 14 - (p.y - 20);
        const along = dx * cx + dy * cy;
        if (along < 0 || along > b.len || Math.abs(dx * cy - dy * cx) > b.w + e.r) continue;
        if (g.time < (b.hit.get(e.uid) || 0)) continue;
        b.hit.set(e.uid, g.time + 0.35);
        g.hurtEnemy(e, b.dmg, cx * 40, cy * 40);
      }
    }
    g.beams = g.beams.filter((b) => b.t < b.dur);
    for (const r of g.rings) {
      r.t += dt;
      if (r.t < 0) {
        r.x = p.x;
        r.y = p.y;
        continue;
      }
      const cur = r.r * Math.min(1, r.t / r.dur);
      g.forNear(r.x, r.y, cur + 60, (e) => {
        if (r.hit.has(e.uid)) return;
        const d = Math.hypot(e.x - r.x, e.y - r.y);
        if (d > cur + e.r) return;
        r.hit.add(e.uid);
        g.hurtEnemy(e, r.dmg, (e.x - r.x) / (d || 1) * 380, (e.y - r.y) / (d || 1) * 380);
        if (r.stun && !e.boss) e.stun = r.stun;
      });
    }
    g.rings = g.rings.filter((r) => r.t < r.dur);
  }
  function drawGroundWeapons(g, c) {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const r of g.rings) {
      if (r.t < 0) continue;
      const k = r.t / r.dur;
      const rad = r.r * Math.min(1, k);
      c.strokeStyle = r.color;
      c.globalAlpha = (1 - k) * 0.9 + 0.1;
      c.lineWidth = 22 * (1 - k) + 3;
      c.beginPath();
      c.ellipse(r.x, r.y, rad, rad * 0.9, 0, 0, TAU);
      c.stroke();
      c.strokeStyle = "#fff";
      c.lineWidth = 3;
      c.stroke();
      c.globalAlpha *= 0.18;
      c.fillStyle = r.color;
      c.fill();
    }
    c.restore();
  }
  function crescent(c, r, sweep, thick) {
    c.beginPath();
    c.arc(0, 0, r, -sweep, sweep);
    c.quadraticCurveTo(r * (1.05 - thick) * 1.25, 0, Math.cos(-sweep) * r, Math.sin(-sweep) * r);
    c.closePath();
  }
  function signature(c, id, r, k) {
    if (id !== "bvl42" && id !== "dreame") return;
    c.fillStyle = id === "bvl42" ? "#e0193c" : "#a24bff";
    for (let i = 0; i < 5; i++) {
      const a = -1 + i * 0.5;
      const d = r * (1.05 + k * 0.35 + i % 2 * 0.08);
      const s = 9 * (1 - k);
      c.save();
      c.translate(Math.cos(a) * d, Math.sin(a) * d);
      c.rotate(a);
      c.beginPath();
      c.moveTo(s * 2, 0);
      c.lineTo(0, s * 0.45);
      c.lineTo(-s, 0);
      c.lineTo(0, -s * 0.45);
      c.fill();
      c.restore();
    }
    if (id !== "dreame") return;
    c.strokeStyle = "#c99bff";
    c.lineWidth = 3;
    c.save();
    c.translate(r * 0.9, 0);
    c.rotate(Math.PI / 2);
    c.beginPath();
    [[-13, 6], [-15, -9], [-6, -1], [0, -13], [6, -1], [15, -9], [13, 6]].forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
    c.closePath();
    c.stroke();
    c.restore();
  }
  function jag(c, x0, y0, x1, y1, seed, t) {
    c.beginPath();
    c.moveTo(x0, y0);
    const n = 7;
    for (let i = 1; i < n; i++) {
      const k = i / n;
      const o = Math.sin(seed + i * 12.9898 + Math.floor(t * 30) * 4.1) * 16;
      c.lineTo(x0 + (x1 - x0) * k + o, y0 + (y1 - y0) * k + o * 0.4);
    }
    c.lineTo(x1, y1);
  }
  function drawWeapons(g, c) {
    const p = g.player;
    for (const w of g.weapons) {
      if (w.id !== "blade" || !(w.active > 0)) continue;
      const img2 = icon("blade");
      if (w.evo) {
        c.strokeStyle = "rgba(255,214,90,0.35)";
        c.lineWidth = 8;
        c.beginPath();
        c.arc(p.x, p.y - 16, w.radius, 0, TAU);
        c.stroke();
      }
      for (let i = 0; i < w.count; i++) {
        const a = w.spin + i / w.count * TAU;
        const x = p.x + Math.cos(a) * w.radius, y = p.y - 16 + Math.sin(a) * w.radius;
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = w.evo ? "rgba(255,200,60,0.5)" : "rgba(110,210,255,0.45)";
        c.lineWidth = 12;
        c.beginPath();
        c.arc(p.x, p.y - 16, w.radius, a - 0.55, a - 0.08);
        c.stroke();
        c.drawImage(glow(w.evo ? "#ffc23c" : "#48b8ff"), x - 30, y - 30, 60, 60);
        c.globalCompositeOperation = "source-over";
        c.save();
        c.translate(x, y);
        c.rotate(a + Math.PI - 0.75);
        const s = w.evo ? 66 : 52;
        c.drawImage(img2, -s / 2, -s / 2, s, s);
        c.restore();
      }
    }
    for (const f of g.fx) {
      const k = f.t / f.dur;
      if (f.type === "slash") {
        c.save();
        c.translate(p.x, p.y - 18);
        c.rotate(f.a + (k - 0.5) * 0.9 * (f.flip ? -1 : 1));
        const r = f.r * (0.7 + Math.min(1, k * 2.2) * 0.3);
        c.globalAlpha = 1 - k * k;
        crescent(c, r * 1.04, 1.25, 0.5);
        c.fillStyle = f.color;
        c.fill();
        crescent(c, r, 1.08, 0.3);
        c.fillStyle = "#ffffff";
        c.fill();
        c.strokeStyle = f.color;
        c.lineWidth = 2.5;
        for (const m of [0.8, 0.66]) {
          c.beginPath();
          c.arc(0, 0, r * m, -0.9 + k, 0.5 + k * 0.6);
          c.stroke();
        }
        signature(c, g.char.id, r, k);
        c.restore();
      } else if (f.type === "bolt" || f.type === "arc") {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 1 - k;
        const [x0, y0, x1, y1] = f.type === "bolt" ? [f.x + 30, f.y - 420, f.x, f.y] : [f.x, f.y, f.x2, f.y2];
        jag(c, x0, y0, x1, y1, f.seed, f.t);
        c.strokeStyle = f.color;
        c.lineWidth = 11;
        c.stroke();
        c.strokeStyle = "#fff";
        c.lineWidth = 3.5;
        c.stroke();
        if (f.type === "bolt") c.drawImage(glow(f.color), f.x - f.r * 1.4, f.y - f.r, f.r * 2.8, f.r * 2);
        c.restore();
      }
    }
    for (const b of g.beams) {
      const k = b.t / b.dur;
      const wide = b.w * Math.sin(Math.min(1, k * 1.15) * Math.PI) + 2;
      c.save();
      c.translate(p.x, p.y - 20);
      c.rotate(b.a);
      c.globalCompositeOperation = "lighter";
      c.fillStyle = b.color;
      c.globalAlpha = 0.35;
      c.globalAlpha = 0.22;
      c.fillRect(14, -wide * 1.3, b.len, wide * 2.6);
      c.globalAlpha = 0.65;
      c.fillRect(14, -wide * 0.75, b.len, wide * 1.5);
      c.fillStyle = "#fff";
      c.fillRect(14, -wide * 0.3, b.len, wide * 0.6);
      c.drawImage(glow(b.color), -wide * 2 + 16, -wide * 2, wide * 4, wide * 4);
      c.drawImage(glow(b.color), b.len - wide * 2, -wide * 2, wide * 4, wide * 4);
      c.restore();
    }
    for (const s of g.shots) {
      const a = Math.atan2(s.vy, s.vx);
      c.save();
      c.translate(s.x, s.y);
      if (s.kind === "bolt") {
        c.rotate(a);
        c.globalCompositeOperation = "lighter";
        c.drawImage(glow(s.color), -s.r * 5, -s.r * 1.4, s.r * 6.5, s.r * 2.8);
        c.drawImage(glow(s.color), -s.r * 1.6, -s.r * 1.6, s.r * 3.2, s.r * 3.2);
        c.fillStyle = "#fff";
        c.beginPath();
        c.ellipse(0, 0, s.r, s.r * 0.45, 0, 0, TAU);
        c.fill();
      } else if (s.kind === "orb" || s.kind === "hole") {
        const pulse = 1 + Math.sin(g.time * 12) * 0.07;
        const r = s.r * pulse * Math.min(1, s.life * 3);
        c.globalCompositeOperation = "lighter";
        c.drawImage(glow(s.color), -r * 2, -r * 2, r * 4, r * 4);
        c.globalCompositeOperation = "source-over";
        if (s.kind === "hole") {
          c.fillStyle = "#07010f";
          c.beginPath();
          c.arc(0, 0, r * 0.62, 0, TAU);
          c.fill();
        }
        c.strokeStyle = "#ffd9ff";
        c.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          c.rotate(g.time * 2 + i);
          c.beginPath();
          c.ellipse(0, 0, r * 1.1, r * 0.34, 0, 0.3, 4);
          c.stroke();
        }
      } else {
        c.globalCompositeOperation = "lighter";
        const d = s.r * 2;
        for (let i = 1; i < 5; i++) {
          c.globalAlpha = 0.6 - i * 0.12;
          c.drawImage(glow(s.color), -Math.cos(a) * i * 12 - d, -Math.sin(a) * i * 12 - d, d * 2, d * 2);
        }
        c.globalAlpha = 1;
        c.globalCompositeOperation = "source-over";
        c.rotate(g.time * 18);
        c.drawImage(icon("ricochet"), -s.r * 1.6, -s.r * 1.6, s.r * 3.2, s.r * 3.2);
      }
      c.restore();
    }
    for (const l of g.lobs) {
      const k = l.t / l.dur;
      const x = l.x0 + (l.x1 - l.x0) * k;
      const y = l.y0 + (l.y1 - l.y0) * k - Math.sin(k * Math.PI) * 90;
      c.strokeStyle = "rgba(255,190,80,0.35)";
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(l.x1, l.y1, l.r * k, l.r * k * 0.8, 0, 0, TAU);
      c.stroke();
      c.save();
      c.translate(x, y);
      c.rotate(k * 8);
      const s = l.child ? 22 : 34;
      c.drawImage(icon("bomb"), -s / 2, -s / 2, s, s);
      c.restore();
    }
  }

  // src/game/bosses.js
  var SETS = {
    boss_titan: ["slam", "charge", "radial", "slam"],
    boss_reaper: ["charge", "spiral", "summon", "slam"],
    boss_queen: ["spiral", "rain", "summon", "radial"],
    boss_omega: ["beam", "radial", "rain", "spiral"],
    boss_beast: ["charge", "charge", "slam", "summon"]
  };
  var BULLET = { boss_titan: "#ff9a2e", boss_reaper: "#ff3d63", boss_queen: "#d35bff", boss_omega: "#3ee8ff", boss_beast: "#ffd23f" };
  function spawnBoss(g, id, rank) {
    const hp = [1800, 8e3, 36e3][rank] * Math.pow(g.arena.mult, 0.85);
    const a = rand(TAU);
    const e = {
      uid: ++g.uid,
      boss: true,
      final: rank === 2,
      sprite: id,
      type: "boss",
      name: BOSS_NAMES[id],
      x: g.player.x + Math.cos(a) * 420,
      y: g.player.y + Math.sin(a) * 320,
      hp,
      maxHp: hp,
      r: 52,
      speed: 52 + rank * 5,
      dmg: (13 + rank * 4) * g.dmgScale(),
      xp: 60 + rank * 40,
      vx: 0,
      vy: 0,
      kx: 0,
      ky: 0,
      flash: 0,
      anim: 0,
      stun: 0,
      scale: rank === 0 ? 0.88 : rank === 1 ? 1 : 1.15,
      rank,
      state: "move",
      st: 2,
      step: 0,
      enraged: false
    };
    g.enemies.push(e);
    g.bosses.push(e);
    g.announce(e.name, rank === 2 ? "BOSS FINAL" : "BOSS", true);
    g.shake(9);
    play("boss", 0.9);
    return e;
  }
  function bullet(g, e, a, speed) {
    g.bullets.push({ x: e.x, y: e.y - 60 * e.scale, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 9, life: 5, dmg: e.dmg * 0.6, color: BULLET[e.sprite] });
  }
  function updateBoss(g, e, dt) {
    const p = g.player;
    const dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    if (!e.enraged && e.hp < e.maxHp * 0.5) {
      e.enraged = true;
      e.speed *= 1.3;
      g.announce("ENRAGÉ !", e.name, true);
      g.burst(e.x, e.y - 60, "#ff3048", 40, 360);
      g.shake(12);
      play("boss", 0.8);
    }
    e.st -= dt;
    const move = (s) => {
      e.x += dx / d * s * dt;
      e.y += dy / d * s * dt;
      e.vx = dx;
    };
    const rest = () => {
      e.state = "move";
      e.st = e.enraged ? 1.4 : 2.4;
    };
    if (d > 750 && e.state === "move") move(e.speed * 4);
    if (e.state === "move") {
      move(e.speed);
      if (e.st > 0) return;
      const set = SETS[e.sprite];
      const atk = set[e.step++ % set.length];
      e.state = atk;
      e.count = 0;
      if (atk === "slam") {
        g.hazard({ type: "circle", x: p.x, y: p.y, r: e.enraged ? 165 : 135, delay: 1.05, dmg: e.dmg * 1.2 });
        e.st = 1.3;
      } else if (atk === "charge") {
        e.ang = Math.atan2(dy, dx);
        g.hazard({ type: "line", x: e.x, y: e.y, a: e.ang, len: 520, w: 48, delay: 0.85, dmg: 0 });
        e.st = 0.85;
      } else if (atk === "beam") {
        const a = Math.atan2(dy, dx);
        for (const off of e.enraged ? [-0.5, 0, 0.5] : [0]) g.hazard({ type: "line", x: e.x, y: e.y, a: a + off, len: 750, w: 30, delay: 1.1, dmg: e.dmg * 1.1, color: BULLET[e.sprite] });
        e.st = 1.5;
      } else if (atk === "radial") e.st = 0.5;
      else if (atk === "spiral") {
        e.st = 2.4;
        e.ang = rand(TAU);
        e.tick = 0;
      } else if (atk === "rain") {
        e.st = 2;
        e.tick = 0;
      } else e.st = 0.7;
      return;
    }
    switch (e.state) {
      case "charge":
        if (e.st <= 0) {
          e.state = "dash";
          e.st = 0.62;
          play("wave", 0.7);
        }
        break;
      case "dash":
        e.x += Math.cos(e.ang) * 820 * dt;
        e.y += Math.sin(e.ang) * 820 * dt;
        e.vx = Math.cos(e.ang);
        g.burst(e.x, e.y, "#ffffff", 2, 80);
        if (e.st <= 0) {
          g.shake(8);
          if (e.enraged && e.count++ < 2) {
            e.ang = Math.atan2(p.y - e.y, p.x - e.x);
            g.hazard({ type: "line", x: e.x, y: e.y, a: e.ang, len: 520, w: 48, delay: 0.5, dmg: 0 });
            e.state = "charge";
            e.st = 0.5;
          } else rest();
        }
        break;
      case "radial":
        if (e.st <= 0) {
          const n = e.enraged ? 20 : 14;
          for (let i = 0; i < n; i++) bullet(g, e, i / n * TAU + e.count * 0.16, 190);
          play("zap", 0.5);
          if (++e.count >= (e.enraged ? 4 : 2)) rest();
          else e.st = 0.55;
        }
        break;
      case "spiral":
        e.tick -= dt;
        if (e.tick <= 0) {
          e.tick = 0.11;
          e.ang += 0.33;
          for (let i = 0; i < (e.enraged ? 4 : 2); i++) bullet(g, e, e.ang + i * TAU / (e.enraged ? 4 : 2), 175);
        }
        if (e.st <= 0) rest();
        break;
      case "rain":
        e.tick -= dt;
        if (e.tick <= 0) {
          e.tick = e.enraged ? 0.18 : 0.3;
          const near = e.count++ % 3 === 0;
          g.hazard({ type: "circle", x: p.x + (near ? 0 : rand(-260, 260)), y: p.y + (near ? 0 : rand(-260, 260)), r: 68, delay: 0.9, dmg: e.dmg * 0.8, color: BULLET[e.sprite] });
        }
        if (e.st <= 0) rest();
        break;
      case "summon":
        if (e.st <= 0) {
          const types = pick([["grunt"], ["fast"], ["grunt", "fast"]]);
          const n = e.enraged ? 14 : 9;
          for (let i = 0; i < n; i++) {
            const a = i / n * TAU;
            g.spawnEnemy(pick(types), e.x + Math.cos(a) * 110, e.y + Math.sin(a) * 90);
            g.burst(e.x + Math.cos(a) * 110, e.y + Math.sin(a) * 90, BULLET[e.sprite], 5, 100);
          }
          rest();
        }
        break;
      default:
        if (e.st <= 0) rest();
    }
  }

  // src/game/engine.js
  var CELL = 64;
  var HERO_SCALE = 0.84 / HERO_CELL.scale;
  var PROP_CELL = 380;
  var Game = class {
    constructor(canvas, { charId, arenaId }, hooks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.hooks = hooks;
      this.char = rosterById[charId];
      this.arena = ARENAS.find((a) => a.id === arenaId);
      this.arenaIndex = ARENAS.indexOf(this.arena);
      const m = save.meta;
      this.meta = (id) => m[id] || 0;
      this.time = 0;
      this.uid = 0;
      this.kills = 0;
      this.coins = 0;
      this.bossKills = 0;
      this.evolutions = 0;
      this.level = 1;
      this.xp = 0;
      this.need = 5;
      this.pendingLevels = 0;
      this.revives = this.meta("revive");
      this.weapons = [];
      this.passives = {};
      this.enemies = [];
      this.bosses = [];
      this.shots = [];
      this.bullets = [];
      this.lobs = [];
      this.newLobs = [];
      this.beams = [];
      this.rings = [];
      this.fx = [];
      this.hazards = [];
      this.pickups = [];
      this.parts = [];
      this.texts = [];
      this.grid = /* @__PURE__ */ new Map();
      this.spawnAcc = 0;
      this.nextWave = 40;
      this.nextElite = 70;
      this.bossStage = 0;
      this.shakeAmt = 0;
      this.paused = false;
      this.over = null;
      this.hudT = 0;
      this.dying = 0;
      this.input = { x: 0, y: 0 };
      this.keys = /* @__PURE__ */ new Set();
      this.props = /* @__PURE__ */ new Map();
      this.player = { x: 0, y: 0, hp: 1, face: 0, dir: "down", flip: false, moving: false, anim: 0, atk: 0, inv: 0, color: this.char.color, stats: {} };
      this.recompute();
      this.player.hp = this.player.stats.maxHp;
      this.addWeapon(this.char.weapon);
      this.sheet = heroSheet(this.char.id);
      this.groundPattern = this.ctx.createPattern(ground(this.arena.id), "repeat");
      const en = this.arena.enemies;
      for (const id of Object.values(en)) monster(id);
      for (const o of [1, 2, 0]) monster(ARENAS[(this.arenaIndex + o) % ARENAS.length].boss);
      this.ambient = Array.from({ length: 45 }, () => ({ x: rand(1), y: rand(1), s: rand(1.5, 4), v: rand(0.01, 0.05), p: rand(TAU) }));
      this.resize = this.resize.bind(this);
      this.onKey = this.onKey.bind(this);
      window.addEventListener("resize", this.resize);
      window.addEventListener("keydown", this.onKey);
      window.addEventListener("keyup", this.onKey);
      this.onBlur = () => {
        this.keys.clear();
        if (!this.paused && !this.over) this.hooks.pause();
      };
      window.addEventListener("blur", this.onBlur);
      this.resize();
      this.announce(this.arena.name, "Survis 8 minutes et abats le boss");
      setMood("game");
      this.last = performance.now();
      this.loop = this.loop.bind(this);
      this.raf = requestAnimationFrame(this.loop);
    }
    destroy() {
      cancelAnimationFrame(this.raf);
      window.removeEventListener("resize", this.resize);
      window.removeEventListener("keydown", this.onKey);
      window.removeEventListener("keyup", this.onKey);
      window.removeEventListener("blur", this.onBlur);
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = this.canvas.clientWidth || window.innerWidth;
      this.h = this.canvas.clientHeight || window.innerHeight;
      this.canvas.width = this.w * dpr;
      this.canvas.height = this.h * dpr;
      this.dpr = dpr;
      this.zoom = clamp(Math.sqrt(this.w * this.h) / 820, 0.64, 1.5);
      this.vw = this.w / this.zoom;
      this.vh = this.h / this.zoom;
    }
    onKey(e) {
      const down = e.type === "keydown";
      if (down && (e.code === "Escape" || e.code === "KeyP") && !e.repeat) {
        this.hooks.togglePause();
        return;
      }
      if (/^(Key[WASD]|Arrow)/.test(e.code)) {
        e.preventDefault();
        if (down) this.keys.add(e.code);
        else this.keys.delete(e.code);
      }
    }
    /* ------------------------------------------------ statistiques ------------------------------------------------ */
    recompute() {
      const c = this.char;
      const L = (id) => this.passives[id] || 0;
      const M2 = this.meta;
      const p = this.player;
      const oldMax = p.stats.maxHp;
      p.stats = {
        maxHp: c.hp + M2("vitality") * 10 + L("heart") * 20,
        regen: L("heart") * 0.5,
        dmg: c.dmg * (1 + 0.05 * M2("might")) * (1 + 0.12 * L("power")) * (1 + 0.04 * L("multi")),
        cd: c.cd * (1 - 0.03 * M2("rhythm")) * (1 - 0.08 * L("haste")),
        area: 1 + 0.12 * L("area"),
        speed: c.speed * (1 + 0.03 * M2("agility")) * (1 + 0.08 * L("boots")),
        magnet: 100 * (1 + 0.15 * M2("reach")) * (1 + 0.35 * L("magnet")),
        armor: (1 - 0.04 * M2("guard")) * (1 - 0.08 * L("armor")),
        extra: Math.floor(L("multi") / 2),
        proj: 1 + 0.12 * L("lens")
      };
      if (oldMax) p.hp = Math.min(p.stats.maxHp, p.hp + Math.max(0, p.stats.maxHp - oldMax));
    }
    addWeapon(id) {
      this.weapons.push({ id, lvl: 1, evo: false, timer: 0.4, active: 0, leech: 0 });
    }
    canEvolve(w) {
      return !w.evo && w.lvl >= MAX_LVL && this.passives[WEAPONS[w.id].req] > 0;
    }
    choices(count) {
      const out = [];
      for (const w of this.weapons) if (this.canEvolve(w)) out.push({ kind: "evo", id: w.id });
      const pool = [];
      for (const w of this.weapons) if (!w.evo && w.lvl < MAX_LVL) pool.push({ kind: "weapon", id: w.id, lvl: w.lvl + 1, weight: 3 });
      if (this.weapons.length < 6) {
        for (const id of Object.keys(WEAPONS)) if (!this.weapons.some((w) => w.id === id)) pool.push({ kind: "weapon", id, lvl: 1, weight: this.weapons.length < 3 ? 1.6 : 0.9 });
      }
      const owned = Object.keys(this.passives).length;
      for (const id of Object.keys(PASSIVES)) {
        const l = this.passives[id] || 0;
        if (l >= MAX_LVL || !l && owned >= 6) continue;
        const synergy = this.weapons.some((w) => WEAPONS[w.id].req === id);
        pool.push({ kind: "passive", id, lvl: l + 1, weight: l ? 2 : synergy ? 2 : 1 });
      }
      while (out.length < count && pool.length) {
        let r = Math.random() * pool.reduce((s, o) => s + o.weight, 0);
        const i = pool.findIndex((o) => (r -= o.weight) <= 0);
        out.push(pool.splice(Math.max(0, i), 1)[0]);
      }
      while (out.length < 3) out.push(out.some((o) => o.kind === "heal") ? { kind: "coins", id: "coin" } : { kind: "heal", id: "potion" });
      return out.slice(0, count);
    }
    apply(choice) {
      if (choice.kind === "weapon") {
        const w = this.weapons.find((x) => x.id === choice.id);
        if (w) w.lvl = Math.min(MAX_LVL, w.lvl + 1);
        else this.addWeapon(choice.id);
      } else if (choice.kind === "passive") {
        this.passives[choice.id] = (this.passives[choice.id] || 0) + 1;
        this.recompute();
      } else if (choice.kind === "evo") {
        const w = this.weapons.find((x) => x.id === choice.id);
        w.evo = true;
        w.timer = 0;
        this.evolutions++;
        this.announce(WEAPONS[w.id].evo, "ÉVOLUTION !");
        this.burst(this.player.x, this.player.y - 30, "#ffd23f", 60, 420);
        play("evolve");
      } else if (choice.kind === "heal") this.heal(this.player.stats.maxHp * 0.35);
      else this.coins += 25;
      this.hudT = 0;
    }
    openChest(big) {
      const results = [];
      const n = big ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const c = this.choices(1)[0];
        this.apply(c);
        results.push(c);
      }
      const coins = big ? 60 : 20;
      this.coins += coins;
      this.paused = true;
      this.hooks.chest(results, coins);
    }
    resume() {
      this.paused = false;
      this.keys.clear();
      this.input.x = this.input.y = 0;
      this.last = performance.now();
    }
    /* ------------------------------------------------ utilitaires ------------------------------------------------ */
    rebuildGrid() {
      this.grid.clear();
      for (const e of this.enemies) {
        const k = Math.floor(e.x / CELL) * 73856093 + Math.floor(e.y / CELL);
        const cell = this.grid.get(k);
        if (cell) cell.push(e);
        else this.grid.set(k, [e]);
      }
    }
    forNear(x, y, r, fn) {
      const x1 = Math.floor((x + r) / CELL), y1 = Math.floor((y + r) / CELL);
      for (let i = Math.floor((x - r) / CELL); i <= x1; i++)
        for (let j = Math.floor((y - r) / CELL); j <= y1; j++) {
          const cell = this.grid.get(i * 73856093 + j);
          if (cell) {
            for (const e of cell) if (e.hp > 0) fn(e);
          }
        }
    }
    nearest(x, y, max, not, exclude) {
      let best = null, bd = max * max;
      for (const e of this.enemies) {
        if (e.hp <= 0 || e === not || exclude?.has(e.uid)) continue;
        const d = dist2(x, y, e.x, e.y);
        if (d < bd) {
          bd = d;
          best = e;
        }
      }
      return best;
    }
    nearestMany(x, y, max, n) {
      return this.enemies.filter((e) => e.hp > 0 && dist2(x, y, e.x, e.y) < max * max).sort((a, b) => dist2(x, y, a.x, a.y) - dist2(x, y, b.x, b.y)).slice(0, n);
    }
    visibleEnemies() {
      const p = this.player;
      return this.enemies.filter((e) => e.hp > 0 && Math.abs(e.x - p.x) < this.vw / 2 && Math.abs(e.y - p.y) < this.vh / 2);
    }
    announce(title, sub, danger) {
      this.hooks.banner(title, sub, danger);
    }
    shake(a) {
      if (save.settings.shake) this.shakeAmt = Math.min(14, Math.max(this.shakeAmt, a));
    }
    burst(x, y, color, n, speed) {
      if (this.parts.length > 500) n = Math.ceil(n / 4);
      for (let i = 0; i < n; i++) {
        const a = rand(TAU), s = rand(0.25, 1) * speed;
        this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.25, 0.65), max: 0.65, size: rand(5, 13), color });
      }
    }
    boom(x, y, r, color) {
      this.fx.push({ type: "boom", x, y, r, t: 0, dur: 0.38, color });
      this.burst(x, y, color, 14, r * 4);
      this.shake(3);
    }
    explode(x, y, r, dmg, knock) {
      this.forNear(x, y, r + 60, (e) => {
        const d = Math.hypot(e.x - x, e.y - y);
        if (d < r + e.r) this.hurtEnemy(e, dmg, (e.x - x) / (d || 1) * knock, (e.y - y) / (d || 1) * knock);
      });
    }
    hazard(h) {
      this.hazards.push({ t: 0, color: "#ff3048", ...h });
    }
    playerAttack(angle) {
      const p = this.player;
      p.face = angle;
      p.atk = 0.26;
    }
    heal(v) {
      const p = this.player;
      const before = p.hp;
      p.hp = Math.min(p.stats.maxHp, p.hp + v);
      if (p.hp - before >= 1) this.texts.push({ x: p.x, y: p.y - 86, text: "+" + Math.round(p.hp - before), color: "#5dff9b", life: 0.8, size: 20 });
    }
    hurtPlayer(dmg) {
      const p = this.player;
      if (p.inv > 0 || this.dying) return;
      const v = dmg * p.stats.armor;
      p.hp -= v;
      p.inv = 0.65;
      this.hooks.hurt();
      this.shake(7);
      this.burst(p.x, p.y - 30, "#ff3864", 10, 200);
      this.texts.push({ x: p.x, y: p.y - 86, text: "-" + Math.round(v), color: "#ff5470", life: 0.7, size: 22 });
      play("hurt", 0.8);
      if (p.hp > 0) return;
      if (this.revives > 0) {
        this.revives--;
        p.hp = p.stats.maxHp * 0.6;
        p.inv = 3;
        this.rings.push({ x: p.x, y: p.y, t: 0, dur: 0.6, r: 360, dmg: 400, hit: /* @__PURE__ */ new Set(), stun: 1.5, color: "#ffe27a" });
        this.announce("SECONDE CHANCE", "Tu te relèves !");
        play("evolve");
      } else {
        p.hp = 0;
        this.dying = 1.6;
        play("lose");
      }
    }
    hurtEnemy(e, dmg, kx = 0, ky = 0) {
      if (e.hp <= 0) return;
      const crit = Math.random() < 0.1;
      const v = dmg * rand(0.9, 1.1) * (crit ? 1.8 : 1);
      e.hp -= v;
      e.flash = 0.09;
      const mass = e.boss ? 0.02 : e.type === "tank" || e.type === "elite" ? 0.25 : 1;
      e.kx += kx * mass;
      e.ky += ky * mass;
      if (save.settings.numbers && this.texts.length < 70) this.texts.push({ x: e.x + rand(-10, 10), y: e.y - 40 * (e.boss ? 3 : 1), text: String(Math.round(v)), color: crit ? "#ffd23f" : "#ffffff", life: 0.55, size: crit ? 20 : 14 });
      play("hit", 0.18);
      if (e.hp <= 0) this.killEnemy(e);
    }
    killEnemy(e) {
      this.kills++;
      this.burst(e.x, e.y - 18, e.boss ? "#ffd23f" : e.type === "bomber" ? "#ff8a2e" : this.player.color, e.boss ? 80 : 7, e.boss ? 500 : 170);
      this.fx.push({ type: "poof", x: e.x, y: e.y - 16, r: e.r * 1.6, t: 0, dur: 0.3 });
      const drop = (kind, value, spread = 0) => this.pickups.push({ kind, value, x: e.x + rand(-spread, spread), y: e.y + rand(-spread, spread), vx: 0, vy: 0, pull: false });
      if (e.boss) {
        this.bossKills++;
        this.bosses = this.bosses.filter((b) => b !== e);
        this.shake(14);
        this.boom(e.x, e.y - 40, 170, "#ffd23f");
        play("boom");
        if (e.final) {
          this.coins += Math.round(150 * this.arena.mult);
          this.won = 2.2;
          this.bullets = [];
          this.hazards = [];
          play("win");
          return;
        }
        setMood("game");
        for (let i = 0; i < 14; i++) drop("coin", 4, 90);
        for (let i = 0; i < 12; i++) drop("xp", Math.ceil(e.xp / 12), 90);
        drop("chest", 1);
        drop("potion", 1, 50);
        return;
      }
      if (e.type === "elite") {
        drop("chest", 0);
        drop("xp", e.xp, 30);
        for (let i = 0; i < 4; i++) drop("coin", 3, 40);
        return;
      }
      drop("xp", e.xp);
      const r = Math.random();
      if (r < 0.045) drop("coin", 1, 12);
      else if (r < 0.056) drop("potion", 1);
      else if (r < 0.0585) drop("magnetItem", 1);
      else if (r < 0.0605) drop("bombItem", 1);
      if (this.pickups.length > 420) {
        const i = this.pickups.findIndex((q) => q.kind === "xp");
        const old = this.pickups.splice(i, 1)[0];
        const other = this.pickups.find((q) => q.kind === "xp");
        if (old && other) other.value += old.value;
      }
    }
    /* ------------------------------------------------ apparitions ------------------------------------------------ */
    dmgScale() {
      return (1 + this.time / 60 * 0.09) * Math.sqrt(this.arena.mult);
    }
    spawnEnemy(type, x, y) {
      const T = ENEMY_TYPES[type === "extra" ? "grunt" : type];
      const m = this.time / 60;
      const scale = this.arena.mult * (1 + m * 0.28 + m * m * 0.045);
      if (x === void 0) {
        const a = rand(TAU);
        const R = Math.hypot(this.vw, this.vh) / 2 + 50;
        x = this.player.x + Math.cos(a) * R;
        y = this.player.y + Math.sin(a) * R;
      }
      const extra = type === "extra";
      const hp = T.hp * scale * (extra ? 1.5 : 1);
      this.enemies.push({
        uid: ++this.uid,
        type: extra ? "grunt" : type,
        sprite: this.arena.enemies[type],
        x,
        y,
        hp,
        maxHp: hp,
        speed: T.speed * rand(0.9, 1.1) * (extra ? 1.25 : 1) * (1 + m * 0.02),
        dmg: T.dmg * this.dmgScale(),
        xp: T.xp,
        r: T.r,
        ai: T.ai,
        scale: type === "elite" ? 1.05 : 1,
        vx: 0,
        kx: 0,
        ky: 0,
        flash: 0,
        anim: rand(1),
        stun: 0,
        cool: rand(1, 3),
        fuse: 0,
        dash: 0
      });
    }
    director(dt) {
      const t = this.time;
      const finalStarted = this.bossStage >= 3;
      const schedule2 = [150, 300, RUN_LENGTH];
      if (this.bossStage < 3 && t >= schedule2[this.bossStage]) {
        const rank = this.bossStage++;
        const i = rank === 2 ? this.arenaIndex : (this.arenaIndex + rank + 1) % ARENAS.length;
        spawnBoss(this, ARENAS[i].boss, rank);
        setMood("boss");
      }
      const cap = Math.min(240, 16 + t * 0.55) * (this.bosses.length ? 0.45 : 1);
      this.spawnAcc += dt * Math.min(26, 1.1 + t / 40 + Math.max(0, t - 180) / 22) * (finalStarted ? 0.5 : 1);
      while (this.spawnAcc >= 1) {
        this.spawnAcc--;
        if (this.enemies.length >= cap) continue;
        const pool = ["grunt", "grunt", "grunt", "grunt"];
        if (t > 25) pool.push("fast");
        if (t > 45) pool.push("extra", "extra");
        if (t > 90) pool.push("tank");
        if (t > 120) pool.push("ranged");
        if (t > 165) pool.push("bomber");
        if (t > 240) pool.push("fast", "tank", "ranged");
        this.spawnEnemy(pick(pool));
      }
      if (t >= this.nextWave && !finalStarted) {
        this.nextWave += 45;
        const n = Math.min(60, 18 + Math.floor(t / 10));
        const R = Math.hypot(this.vw, this.vh) / 2 + 30;
        if (Math.random() < 0.5) {
          for (let i = 0; i < n; i++) {
            const a = i / n * TAU;
            this.spawnEnemy(t > 200 ? "grunt" : "fast", this.player.x + Math.cos(a) * R, this.player.y + Math.sin(a) * R);
          }
          this.announce("ENCERCLEMENT", "Perce la ligne !");
        } else {
          const a = rand(TAU);
          for (let i = 0; i < n; i++) this.spawnEnemy(i % 3 ? "grunt" : "fast", this.player.x + Math.cos(a) * R + rand(-140, 140), this.player.y + Math.sin(a) * R + rand(-140, 140));
          this.announce("HORDE EN APPROCHE", "Une vague déferle");
        }
      }
      if (t >= this.nextElite && !finalStarted) {
        this.nextElite += 80;
        this.spawnEnemy("elite");
        this.announce("CHEVALIER D’ÉLITE", "Il garde un coffre", true);
      }
    }
    /* ------------------------------------------------ mise à jour ------------------------------------------------ */
    update(dt) {
      const p = this.player;
      this.time += dt;
      p.inv -= dt;
      p.atk -= dt;
      this.shakeAmt = Math.max(0, this.shakeAmt - dt * 30);
      if (this.dying) {
        this.dying -= dt;
        this.updateFx(dt);
        if (this.dying <= 0) this.finish(false);
        return;
      }
      if (this.won) {
        this.won -= dt;
        this.updateFx(dt);
        this.updatePickups(dt);
        if (this.won <= 0) this.finish(true);
        return;
      }
      const k = this.keys;
      let mx = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0);
      let my = (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) - (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0);
      if (!mx && !my) {
        mx = this.input.x;
        my = this.input.y;
      }
      const len = Math.hypot(mx, my);
      p.moving = len > 0.12;
      if (p.moving) {
        const s = p.stats.speed * Math.min(1, len);
        p.x += mx / len * s * dt;
        p.y += my / len * s * dt;
        if (p.atk <= 0) p.face = Math.atan2(my, mx);
        if (Math.random() < dt * 9) this.parts.push({ x: p.x + rand(-8, 8), y: p.y + 2, vx: -mx * 20, vy: -20, life: 0.4, max: 0.4, size: 9, color: this.char.type === "exclusive" ? p.color : "#b8aecb" });
      }
      p.anim += dt * (p.moving ? 2.2 : 0.9);
      this.collideProps(p);
      if (p.stats.regen) p.hp = Math.min(p.stats.maxHp, p.hp + p.stats.regen * dt);
      this.director(dt);
      this.rebuildGrid();
      this.updateEnemies(dt);
      updateWeapons(this, dt);
      updateShots(this, dt);
      this.enemies = this.enemies.filter((e) => e.hp > 0);
      for (const b of this.bullets) {
        b.life -= dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (dist2(b.x, b.y, p.x, p.y - 30) < (b.r + 17) ** 2) {
          this.hurtPlayer(b.dmg);
          b.life = 0;
        }
      }
      this.bullets = this.bullets.filter((b) => b.life > 0);
      for (const h of this.hazards) {
        h.t += dt;
        if (h.t < h.delay || h.done) continue;
        h.done = true;
        if (!h.dmg) continue;
        if (h.type === "circle") {
          if (dist2(h.x, h.y, p.x, p.y) < (h.r + 10) ** 2) this.hurtPlayer(h.dmg);
          this.boom(h.x, h.y, h.r, h.color);
          play("boom", 0.5);
        } else {
          const cx = Math.cos(h.a), cy = Math.sin(h.a), dx = p.x - h.x, dy = p.y - h.y;
          const along = dx * cx + dy * cy;
          if (along > 0 && along < h.len && Math.abs(dx * cy - dy * cx) < h.w + 10) this.hurtPlayer(h.dmg);
          h.beam = 0.3;
          this.shake(5);
          play("laser", 0.6);
        }
      }
      this.hazards = this.hazards.filter((h) => !h.done || h.beam > 0 && (h.beam -= dt) > 0);
      this.updatePickups(dt);
      this.updateFx(dt);
      if (this.pendingLevels > 0 && !this.paused && !this.won && !this.dying) {
        this.pendingLevels--;
        this.paused = true;
        play("levelup");
        this.hooks.levelUp(this.choices(3));
      }
    }
    updateEnemies(dt) {
      const p = this.player;
      const far = Math.hypot(this.vw, this.vh) / 2 + 320;
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        e.anim = (e.anim + dt * (e.boss ? 0.8 : 1.7)) % 1;
        e.flash -= dt;
        e.x += e.kx * dt;
        e.y += e.ky * dt;
        const damp = Math.pow(2e-3, dt);
        e.kx *= damp;
        e.ky *= damp;
        const dx = p.x - e.x, dy = p.y - e.y;
        const d = Math.hypot(dx, dy) || 1;
        if (e.stun > 0) {
          e.stun -= dt;
          continue;
        }
        if (e.boss) updateBoss(this, e, dt);
        else {
          let ux = dx / d, uy = dy / d, sp = e.speed;
          if (e.ai === "swarm") {
            const w = Math.sin(this.time * 5 + e.uid) * 0.6;
            [ux, uy] = [ux - uy * w, uy + ux * w];
          } else if (e.ai === "ranged") {
            if (d < 190) sp = -sp * 0.7;
            else if (d < 260) sp = 0;
            e.cool -= dt;
            if (e.cool <= 0 && d < 380) {
              e.cool = 2.8;
              const a = Math.atan2(dy, dx);
              this.bullets.push({ x: e.x, y: e.y - 30, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: 7, life: 4, dmg: e.dmg, color: "#ff4fd8" });
            }
          } else if (e.ai === "bomber") {
            if (e.fuse > 0) {
              sp = 0;
              e.fuse -= dt;
              e.flash = Math.sin(e.fuse * 40) > 0 ? 0.01 : 0;
              if (e.fuse <= 0) {
                this.boom(e.x, e.y - 12, 88, "#ff8a2e");
                if (d < 92) this.hurtPlayer(e.dmg);
                this.explode(e.x, e.y, 88, 50 * this.arena.mult, 250);
                if (e.hp > 0) this.hurtEnemy(e, 1e9);
                play("boom", 0.7);
                continue;
              }
            } else if (d < 60) {
              e.fuse = 0.65;
              this.hazard({ type: "circle", x: e.x, y: e.y, r: 88, delay: 0.65, dmg: 0 });
            }
          } else if (e.ai === "elite") {
            e.cool -= dt;
            if (e.cool <= 0) {
              e.cool = 4;
              e.dash = 0.55;
            }
            if (e.dash > 0) {
              e.dash -= dt;
              sp *= 3.6;
            }
          }
          if (d > far) {
            const a = rand(TAU);
            e.x = p.x + Math.cos(a) * (far - 260);
            e.y = p.y + Math.sin(a) * (far - 260);
            continue;
          }
          e.x += ux * sp * dt;
          e.y += uy * sp * dt;
          e.vx = dx;
          let n = 0;
          this.forNear(e.x, e.y, e.r, (o) => {
            if (o === e || n > 5) return;
            const ox = e.x - o.x, oy = e.y - o.y;
            const dd = ox * ox + oy * oy;
            const min = (e.r + o.r) * 0.85;
            if (dd < min * min && dd > 0.01) {
              n++;
              const l = Math.sqrt(dd);
              const push = (min - l) / l * 0.28 * (o.r > e.r ? 1.5 : 0.8);
              e.x += ox * push;
              e.y += oy * push;
            }
          });
        }
        if (dist2(e.x, e.y, p.x, p.y) < (e.r + 14) ** 2) this.hurtPlayer(e.dmg);
      }
    }
    updatePickups(dt) {
      const p = this.player;
      for (const q of this.pickups) {
        const dx = p.x - q.x, dy = p.y - 20 - q.y;
        const d = Math.hypot(dx, dy) || 1;
        const auto = q.kind === "xp" || q.kind === "coin";
        if (!q.pull && d < (auto ? p.stats.magnet : 44)) {
          q.pull = true;
          q.speed = -140;
        }
        if (this.won && auto) q.pull = true;
        if (!q.pull) continue;
        q.speed = Math.min(900, (q.speed || 0) + 1500 * dt);
        q.x += dx / d * q.speed * dt;
        q.y += dy / d * q.speed * dt;
        if (d > 22) continue;
        q.got = true;
        if (q.kind === "xp") {
          this.gainXp(q.value);
          play("gem", 0.35);
        } else if (q.kind === "coin") {
          this.coins += q.value;
          play("coin", 0.4);
        } else if (q.kind === "potion") {
          this.heal(p.stats.maxHp * 0.3);
          play("levelup", 0.5);
        } else if (q.kind === "magnetItem") {
          for (const o of this.pickups) if (o.kind === "xp" || o.kind === "coin") o.pull = true;
          play("wave", 0.6);
        } else if (q.kind === "bombItem") {
          for (const e of this.visibleEnemies()) this.hurtEnemy(e, e.boss ? e.maxHp * 0.05 : 400 * this.arena.mult);
          this.fx.push({ type: "flash", t: 0, dur: 0.4 });
          this.shake(12);
          play("boom");
        } else if (q.kind === "chest") {
          this.openChest(q.value === 1);
        }
      }
      this.pickups = this.pickups.filter((q) => !q.got);
    }
    gainXp(v) {
      this.xp += v * (1 + 0.06 * this.meta("wisdom"));
      while (this.xp >= this.need) {
        this.xp -= this.need;
        this.level++;
        this.pendingLevels++;
        this.need = Math.floor(5 + (this.level - 1) * 4 + Math.pow(this.level, 1.55));
      }
    }
    updateFx(dt) {
      for (const f of this.fx) f.t += dt;
      this.fx = this.fx.filter((f) => f.t < f.dur);
      for (const q of this.parts) {
        q.life -= dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.vx *= 0.92;
        q.vy *= 0.92;
      }
      this.parts = this.parts.filter((q) => q.life > 0);
      for (const t of this.texts) {
        t.life -= dt;
        t.y -= 42 * dt;
      }
      this.texts = this.texts.filter((t) => t.life > 0);
    }
    finish(win) {
      if (this.over) return;
      const coins = Math.round((this.coins + this.kills / 25 + this.time / 12) * (1 + 0.1 * this.meta("greed")));
      this.over = { win, time: this.time, kills: this.kills, level: this.level, coins, bosses: this.bossKills, evolutions: this.evolutions, unlock: win || this.time >= UNLOCK_TIME };
      this.paused = true;
      this.hooks.end(this.over);
    }
    /* ------------------------------------------------ rendu ------------------------------------------------ */
    loop(now) {
      this.raf = requestAnimationFrame(this.loop);
      const dt = clamp((now - this.last) / 1e3, 0, 0.033);
      this.last = now;
      if (!this.paused && !this.over) this.update(dt);
      this.render();
      this.hudT -= dt;
      if (this.hudT <= 0) {
        this.hudT = 0.1;
        this.hooks.hud(this);
      }
    }
    propsIn(cx, cy) {
      const key2 = cx + "," + cy;
      let list = this.props.get(key2);
      if (!list) {
        const r = seeded(cx * 92837111 ^ cy * 689287499 ^ this.arenaIndex * 7919 + 13);
        list = [];
        const n = r() < 0.25 ? 0 : r() < 0.7 ? 1 : 2;
        for (let i = 0; i < n; i++) {
          const id = this.arena.props[Math.floor(r() * this.arena.props.length)];
          const x = (cx + 0.12 + r() * 0.76) * PROP_CELL, y = (cy + 0.12 + r() * 0.76) * PROP_CELL;
          if (Math.hypot(x, y) > 140) list.push({ id, x, y, s: 0.85 + r() * 0.3, flip: r() < 0.5 });
        }
        this.props.set(key2, list);
      }
      return list;
    }
    collideProps(p) {
      const cx = Math.floor(p.x / PROP_CELL), cy = Math.floor(p.y / PROP_CELL);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (const o of this.propsIn(cx + i, cy + j)) {
            const dx = p.x - o.x, dy = (p.y - o.y) * 1.6;
            const d = Math.hypot(dx, dy);
            const R = 30 * o.s;
            if (d < R && d > 0.01) {
              p.x += dx / d * (R - d);
              p.y += dy / d * (R - d) / 1.6;
            }
          }
    }
    shadow(c, x, y, r) {
      c.fillStyle = "rgba(4,2,10,0.38)";
      c.beginPath();
      c.ellipse(x, y, r, r * 0.38, 0, 0, TAU);
      c.fill();
    }
    render() {
      const c = this.ctx;
      const p = this.player;
      const { vw, vh, zoom, dpr } = this;
      const sx = this.shakeAmt ? rand(-this.shakeAmt, this.shakeAmt) : 0;
      const sy = this.shakeAmt ? rand(-this.shakeAmt, this.shakeAmt) : 0;
      const left = p.x - vw / 2 + sx, top = p.y - vh / 2 + sy - 20;
      c.setTransform(dpr * zoom, 0, 0, dpr * zoom, -left * dpr * zoom, -top * dpr * zoom);
      c.fillStyle = this.groundPattern;
      c.fillRect(left - 2, top - 2, vw + 4, vh + 4);
      this.drawHazards(c);
      drawGroundWeapons(this, c);
      const vis = (x, y, m) => x > left - m && x < left + vw + m && y > top - m && y < top + vh + m;
      const list = [];
      for (let i = Math.floor((left - 150) / PROP_CELL); i <= Math.floor((left + vw + 150) / PROP_CELL); i++)
        for (let j = Math.floor((top - 100) / PROP_CELL); j <= Math.floor((top + vh + 220) / PROP_CELL); j++) for (const o of this.propsIn(i, j)) list.push({ y: o.y, prop: o });
      for (const e of this.enemies) if (vis(e.x, e.y, 220)) list.push({ y: e.y, enemy: e });
      list.push({ y: p.y, hero: true });
      list.sort((a, b) => a.y - b.y);
      for (const it of list) {
        if (it.prop) this.shadow(c, it.prop.x, it.prop.y, 32 * it.prop.s);
        else if (it.enemy) this.shadow(c, it.enemy.x, it.enemy.y, it.enemy.r * (it.enemy.boss ? 1.5 : 1.1) * it.enemy.scale);
      }
      this.shadow(c, p.x, p.y + 2, 24);
      c.strokeStyle = p.color;
      c.globalAlpha = 0.55 + Math.sin(this.time * 4) * 0.15;
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(p.x, p.y + 2, 30, 12, 0, 0, TAU);
      c.stroke();
      c.globalAlpha = 1;
      for (const q of this.pickups) {
        if (!vis(q.x, q.y, 40)) continue;
        const id = q.kind === "xp" ? q.value >= 20 ? "gem3" : q.value >= 3 ? "gem2" : "gem1" : q.kind;
        const size = q.kind === "xp" ? q.value >= 20 ? 40 : q.value >= 3 ? 30 : 24 : q.kind === "coin" ? 26 : q.kind === "chest" ? 58 : 38;
        const bob = Math.sin(this.time * 4 + q.x * 0.1) * 3;
        if (q.kind === "chest" || q.kind === "magnetItem" || q.kind === "bombItem" || q.kind === "potion") c.drawImage(glow("#ffd23f"), q.x - size, q.y - size, size * 2, size * 2);
        c.drawImage(icon(id), q.x - size / 2, q.y - size / 2 - 6 + bob, size, size);
      }
      for (const it of list) {
        if (it.prop) {
          const o = it.prop;
          const img2 = prop(o.id);
          const s = o.s / 1.5 * 0.95;
          if (o.y > p.y && o.y - p.y < 110 && Math.abs(o.x - p.x) < 45) c.globalAlpha = 0.45;
          c.save();
          c.translate(o.x, o.y);
          c.scale(o.flip ? -s : s, s);
          c.drawImage(img2, -150, -250);
          c.restore();
          c.globalAlpha = 1;
        } else if (it.enemy) this.drawEnemy(c, it.enemy);
        else this.drawPlayer(c);
      }
      drawWeapons(this, c);
      this.drawFx(c);
      for (const b of this.bullets) {
        c.globalCompositeOperation = "lighter";
        c.drawImage(glow(b.color), b.x - b.r * 2.6, b.y - b.r * 2.6, b.r * 5.2, b.r * 5.2);
        c.globalCompositeOperation = "source-over";
        c.fillStyle = b.color;
        c.strokeStyle = "#fff";
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(b.x, b.y, b.r * 0.75, 0, TAU);
        c.fill();
        c.stroke();
      }
      c.textAlign = "center";
      c.lineJoin = "round";
      for (const t of this.texts) {
        c.globalAlpha = Math.min(1, t.life * 3);
        c.font = `700 ${t.size}px "Barlow Condensed", sans-serif`;
        c.lineWidth = 3.5;
        c.strokeStyle = "#150a1f";
        c.strokeText(t.text, t.x, t.y);
        c.fillStyle = t.color;
        c.fillText(t.text, t.x, t.y);
      }
      c.globalAlpha = 1;
      this.drawAtmosphere(c);
    }
    drawPlayer(c) {
      const p = this.player;
      const a = p.atk > 0 ? p.face : p.moving ? p.face : null;
      if (a !== null) {
        const cx = Math.cos(a), cy = Math.sin(a);
        if (Math.abs(cx) >= Math.abs(cy) * 0.8) {
          p.dir = "side";
          p.flip = cx < 0;
        } else {
          p.dir = cy < 0 ? "up" : "down";
          p.flip = false;
        }
      }
      let key2, frame;
      if (this.dying) {
        key2 = this.dying > 1.25 ? "hit" : "death";
        frame = 0;
      } else if (p.inv > 0.5 && p.inv < 0.7) {
        key2 = "hit";
        frame = 0;
      } else if (p.atk > 0) {
        key2 = "attack_" + p.dir;
        frame = Math.min(4, Math.floor((1 - p.atk / 0.26) * 5));
      } else {
        key2 = (p.moving && !this.paused ? "run_" : "idle_") + p.dir;
        frame = Math.floor(p.anim * HERO_ROWS[key2][1]) % HERO_ROWS[key2][1];
      }
      const [row] = HERO_ROWS[key2];
      const { w, h, footX, footY } = HERO_CELL;
      c.save();
      c.translate(p.x, p.y + 2);
      c.scale((p.flip ? -1 : 1) * HERO_SCALE, HERO_SCALE);
      if (p.inv > 0 && !this.dying && Math.floor(p.inv * 16) % 2) c.globalAlpha = 0.45;
      c.drawImage(this.sheet, frame * w, row * h, w, h, -footX, -footY, w, h);
      c.restore();
      if (!this.dying) {
        const bw = 52, k = clamp(p.hp / p.stats.maxHp, 0, 1);
        c.fillStyle = "#150a1f";
        c.fillRect(p.x - bw / 2 - 2, p.y + 16, bw + 4, 9);
        c.fillStyle = k > 0.35 ? "#5dff8f" : "#ff3d5e";
        c.fillRect(p.x - bw / 2, p.y + 18, bw * k, 5);
      }
    }
    drawEnemy(c, e) {
      const m = monster(e.sprite);
      const frame = e.stun > 0 ? 0 : Math.floor(e.anim * m.frames) % m.frames;
      const k = e.scale / m.s;
      c.save();
      c.translate(e.x, e.y);
      if (e.type === "elite") c.drawImage(glow("#ff3048"), -55, -40, 110, 60);
      c.scale((e.vx < 0 ? -1 : 1) * k, k);
      c.drawImage(m.sheet, frame * m.w, 0, m.w, m.h, -m.w / 2, -m.footY, m.w, m.h);
      if (e.flash > 0) {
        c.globalAlpha = 0.75;
        c.drawImage(m.flash, frame * m.w, 0, m.w, m.h, -m.w / 2, -m.footY, m.w, m.h);
      }
      c.restore();
      if (e.type === "elite" || e.type === "tank" && e.hp < e.maxHp) {
        const bw = e.r * 2, y = e.y + 8;
        c.fillStyle = "#150a1f";
        c.fillRect(e.x - bw / 2 - 1, y - 1, bw + 2, 6);
        c.fillStyle = "#ff4a5e";
        c.fillRect(e.x - bw / 2, y, bw * Math.max(0, e.hp) / e.maxHp, 4);
      }
    }
    drawHazards(c) {
      for (const h of this.hazards) {
        const k = Math.min(1, h.t / h.delay);
        c.save();
        if (h.type === "circle") {
          c.translate(h.x, h.y);
          c.fillStyle = h.color;
          c.globalAlpha = 0.16;
          c.beginPath();
          c.arc(0, 0, h.r, 0, TAU);
          c.fill();
          c.globalAlpha = 0.34;
          c.beginPath();
          c.arc(0, 0, h.r * k, 0, TAU);
          c.fill();
          c.globalAlpha = 0.9;
          c.strokeStyle = h.color;
          c.lineWidth = 3;
          c.setLineDash([16, 10]);
          c.lineDashOffset = -this.time * 40;
          c.beginPath();
          c.arc(0, 0, h.r, 0, TAU);
          c.stroke();
        } else {
          c.translate(h.x, h.y);
          c.rotate(h.a);
          c.fillStyle = h.color;
          if (h.done) {
            c.globalAlpha = h.beam / 0.3;
            c.globalCompositeOperation = "lighter";
            c.fillRect(0, -h.w, h.len, h.w * 2);
            c.fillStyle = "#fff";
            c.fillRect(0, -h.w * 0.35, h.len, h.w * 0.7);
          } else {
            c.globalAlpha = 0.18;
            c.fillRect(0, -h.w, h.len, h.w * 2);
            c.globalAlpha = 0.35;
            c.fillRect(0, -h.w * k, h.len, h.w * 2 * k);
            c.globalAlpha = 0.9;
            c.strokeStyle = h.color;
            c.lineWidth = 2;
            c.strokeRect(0, -h.w, h.len, h.w * 2);
          }
        }
        c.restore();
      }
    }
    drawFx(c) {
      for (const f of this.fx) {
        const k = f.t / f.dur;
        if (f.type === "boom") {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 1 - k;
          const r = f.r * (0.5 + k * 0.7);
          c.drawImage(glow(f.color), f.x - r * 1.5, f.y - r * 1.5, r * 3, r * 3);
          c.strokeStyle = "#fff";
          c.lineWidth = 8 * (1 - k);
          c.beginPath();
          c.arc(f.x, f.y, r, 0, TAU);
          c.stroke();
          c.fillStyle = f.color;
          c.beginPath();
          for (let i = 0; i < 20; i++) {
            const a = i / 20 * TAU + f.x;
            const rr = i % 2 ? r * 0.45 : r * (0.9 + i * 7 % 5 * 0.08);
            c.lineTo(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr);
          }
          c.fill();
          c.restore();
        } else if (f.type === "poof") {
          c.globalAlpha = 1 - k;
          c.fillStyle = "#eee6ff";
          for (let i = 0; i < 5; i++) {
            const a = i / 5 * TAU + f.x;
            c.beginPath();
            c.arc(f.x + Math.cos(a) * f.r * k, f.y + Math.sin(a) * f.r * k, f.r * 0.32 * (1 - k), 0, TAU);
            c.fill();
          }
          c.globalAlpha = 1;
        }
      }
      c.globalCompositeOperation = "lighter";
      for (const q of this.parts) {
        const s = q.size * (q.life / q.max) * 1.6;
        c.drawImage(glow(q.color), q.x - s, q.y - s, s * 2, s * 2);
      }
      c.globalCompositeOperation = "source-over";
    }
    drawAtmosphere(c) {
      const { w, h, dpr } = this;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!this.vignette || this.vkey !== w + "x" + h) {
        this.vkey = w + "x" + h;
        const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) / 2);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, this.arena.fog);
        this.vignette = g;
        this.light = radial(c, w / 2, h / 2, Math.min(w, h) * 0.45, [0, "rgba(255,240,220,0.07)", 1, "rgba(255,240,220,0)"]);
      }
      c.fillStyle = this.light;
      c.fillRect(0, 0, w, h);
      c.fillStyle = this.vignette;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      const img2 = glow(this.arena.particle);
      for (const a of this.ambient) {
        const x = ((a.x * w - this.player.x * 0.25 + Math.sin(this.time + a.p) * 20) % w + w) % w;
        const y = ((a.y * h - this.player.y * 0.25 - this.time * a.v * h) % h + h) % h;
        c.globalAlpha = 0.5 + Math.sin(this.time * 2 + a.p) * 0.3;
        c.drawImage(img2, x - a.s * 2, y - a.s * 2, a.s * 4, a.s * 4);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      const arrow = (e, color) => {
        const dx = (e.x - this.player.x) * this.zoom, dy = (e.y - this.player.y) * this.zoom;
        if (Math.abs(dx) < w / 2 && Math.abs(dy) < h / 2) return;
        const k = Math.min((w / 2 - 28) / Math.abs(dx || 1), (h / 2 - 110) / Math.abs(dy || 1));
        c.save();
        c.translate(w / 2 + dx * k, h / 2 + dy * k);
        c.rotate(Math.atan2(dy, dx));
        c.beginPath();
        c.moveTo(16, 0);
        c.lineTo(-10, -12);
        c.lineTo(-4, 0);
        c.lineTo(-10, 12);
        c.closePath();
        c.fillStyle = color;
        c.strokeStyle = "#150a1f";
        c.lineWidth = 3;
        c.fill();
        c.stroke();
        c.restore();
      };
      for (const b of this.bosses) arrow(b, "#ff3d5e");
      for (const q of this.pickups) if (q.kind === "chest") arrow(q, "#ffd23f");
      const flash = this.fx.find((f) => f.type === "flash");
      if (flash) {
        c.fillStyle = `rgba(255,245,220,${1 - flash.t / flash.dur})`;
        c.fillRect(0, 0, w, h);
      }
    }
  };

  // src/game/art/menubg.js
  var layers = null;
  var key = "";
  function build(w, h) {
    const r = seeded(42);
    const sky = makeCanvas(w, h);
    let x = sky.getContext("2d");
    x.fillStyle = linear(x, 0, 0, 0, h, [0, "#090516", 0.45, "#251048", 0.72, "#5a1c5e", 1, "#12081c"]);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      x.fillStyle = `rgba(255,240,255,${0.15 + r() * 0.6})`;
      x.fillRect(r() * w, r() * h * 0.55, r() * 2 + 0.5, r() * 2 + 0.5);
    }
    const m = Math.min(w, h) * 0.24;
    const mx = w * 0.5, my = h * 0.34;
    x.fillStyle = radial(x, mx, my, m * 2.6, [0, "rgba(178,100,255,0.6)", 1, "rgba(178,100,255,0)"]);
    x.fillRect(0, 0, w, h);
    ellipse(x, mx, my, m, m, linear(x, mx - m, my - m, mx + m, my + m, [0, "#f3e4ff", 0.6, "#b98af0", 1, "#6b35b8"]), 0);
    for (const [a, b, s] of [[-0.35, -0.2, 0.18], [0.3, 0.25, 0.24], [0.15, -0.45, 0.09], [-0.4, 0.35, 0.11]]) ellipse(x, mx + a * m, my + b * m, s * m, s * m, "rgba(90,40,150,0.28)", 0);
    const skyline = (base, col, minH, maxH, win, alpha) => {
      const c = makeCanvas(w, h);
      const g = c.getContext("2d");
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
    const far = skyline(h * 0.66, "#2a1250", h * 0.08, h * 0.27, ["#d59bff", "#ff7ab8"], 0.6);
    const near = skyline(h * 0.72, "#130a24", h * 0.04, h * 0.2, ["#ffd07a", "#7ae6ff"], 0.85);
    const fg = makeCanvas(w, h);
    x = fg.getContext("2d");
    const floor = h * 0.7;
    x.fillStyle = linear(x, 0, floor, 0, h, [0, "#2b1c40", 1, "#0b0614"]);
    x.fillRect(0, floor, w, h - floor);
    line(x, [0, floor, w, floor], "#8d5bd0", 3);
    for (let i = -8; i <= 8; i++) line(x, [w / 2 + i * 60, floor, w / 2 + i * 190, h], "rgba(170,120,255,0.1)", 2);
    for (let i = 1; i < 6; i++) line(x, [0, floor + i * i * 9, w, floor + i * i * 9], "rgba(170,120,255,0.1)", 2);
    for (const side of w >= 700 ? [0, 1] : []) {
      const bw = Math.max(110, w * 0.2);
      const bx = side ? w - bw : 0;
      const by = floor - h * 0.11;
      poly(x, side ? [bx, by + 24, w, by - 16, w, floor + 30, bx, floor + 6] : [0, by - 16, bw, by + 24, bw, floor + 6, 0, floor + 30]);
      x.fillStyle = "#1b102e";
      x.fill();
      x.strokeStyle = "#06030c";
      x.lineWidth = 4;
      x.stroke();
      x.save();
      x.translate(bx + bw * 0.5, by + 40);
      x.rotate(side ? -0.14 : 0.14);
      x.textAlign = "center";
      x.font = `${Math.min(46, bw * 0.24)}px "Permanent Marker", cursive`;
      x.fillStyle = side ? "#a24bff" : "#f2edff";
      x.fillText(side ? "DREAM-E" : "BVL42", 0, 18);
      const s = Math.min(1.5, bw / 120);
      line(x, [-20 * s, -18 * s, -24 * s, -40 * s, -10 * s, -28 * s, 0, -46 * s, 10 * s, -28 * s, 24 * s, -40 * s, 20 * s, -18 * s], side ? "#f2edff" : "#c3142f", 4);
      x.restore();
    }
    x.fillStyle = radial(x, w / 2, floor + h * 0.02, Math.min(w, 600) * 0.4, [0, "rgba(176,90,255,0.45)", 1, "rgba(176,90,255,0)"]);
    x.fillRect(0, floor - 200, w, h);
    return { sky, far, near, fg, mx, my, m };
  }
  function drawMenuBg(c, w, h, t) {
    const k = w + "x" + h + (document.fonts?.check('20px "Permanent Marker"') ? "f" : "");
    if (k !== key) {
      key = k;
      layers = build(w, h);
    }
    const { sky, far, near, fg, mx, my, m } = layers;
    c.drawImage(sky, 0, 0);
    c.strokeStyle = "rgba(230,200,255,0.25)";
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
      const y = h - (t * (14 + i % 7 * 6) + i * 91) % h;
      c.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t + i));
      c.fillStyle = i % 5 === 0 ? "#ff5d8f" : i % 3 === 0 ? "#ffffff" : "#b978ff";
      c.beginPath();
      c.arc(x, y, 1 + i % 3, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  // src/game/art/portrait.js
var cache2 = {};
var portraitImages = new Map();
const BACKGROUNDS = {
  bvl42: { sky: ['#38102a', '#12061a'], glow: '#e0193c', far: '#33103e', near: '#0d0616', emblem: 'moon', tag: 'BVL42' },
  dreame: { sky: ['#43177e', '#150826'], glow: '#a24bff', far: '#2c1254', near: '#0d0616', emblem: 'crown', tag: 'DREAM-E', pillars: true },
  kai: { sky: ['#8a3410', '#1c0d20'], glow: '#ffad52', far: '#4a1e2e', near: '#120818', emblem: 'phones', tag: 'KAI', sun: '#ffd35a' },
  nova: { sky: ['#0d3a5c', '#081426'], glow: '#2fd6ff', far: '#11385c', near: '#081020', emblem: 'bolt', tag: 'NOVA' },
  rook: { sky: ['#54381a', '#171008'], glow: '#ffcf5a', far: '#3a2a14', near: '#120c06', emblem: 'shield', tag: 'ROOK', pillars: true },
  kai_neon: { sky: ['#470b57', '#0a0618'], glow: '#3dffd0', far: '#221046', near: '#08040f', emblem: 'disc', tag: 'NEON' },
  nova_dusk: { sky: ['#93304e', '#1c0d24'], glow: '#ff9a6b', far: '#4a1a30', near: '#120818', emblem: 'sun', tag: 'DUSK', sun: '#ffb63b' },
  rook_obsidian: { sky: ['#570d14', '#12060a'], glow: '#ff5a5a', far: '#2e0d16', near: '#0d0508', emblem: 'shield', tag: 'OBSIDIENNE', cracks: true },
  mad: { sky: ['#083844', '#050914'], glow: '#19d3e6', far: '#0b2638', near: '#04070f', emblem: 'bolt', tag: 'MꞤÐ', storm: true },
  kcoe: { sky: ['#471a7e', '#0d061a'], glow: '#8b3dff', far: '#261146', near: '#08040f', emblem: 'zero', tag: 'K-CØE' },
};

function hashId(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h || 1;
}

function drawEmblem(x, kind, cx, cy, col, dark) {
  x.save();
  x.shadowColor = col;
  x.shadowBlur = 14;
  if (kind === 'crown') {
    line(x, [cx - 26, cy + 12, cx - 28, cy - 14, cx - 10, cy - 1, cx, cy - 20, cx + 10, cy - 1, cx + 28, cy - 14, cx + 26, cy + 12], col, 6);
    line(x, [cx - 24, cy + 20, cx + 24, cy + 20], col, 4);
  } else if (kind === 'bolt') {
    poly(x, [cx + 7, cy - 24, cx - 13, cy + 4, cx - 1, cy + 4, cx - 8, cy + 24, cx + 15, cy - 6, cx + 2, cy - 6]);
    paint(x, col, 2);
  } else if (kind === 'moon') {
    ellipse(x, cx, cy, 17, 17, col, 0);
    ellipse(x, cx + 9, cy - 6, 14, 14, dark, 0);
  } else if (kind === 'phones') {
    x.beginPath();
    x.arc(cx, cy - 2, 20, Math.PI * 1.05, Math.PI * 1.95);
    x.lineWidth = 6; x.strokeStyle = col; x.stroke();
    ellipse(x, cx - 20, cy + 4, 6, 9, col, 0);
    ellipse(x, cx + 20, cy + 4, 6, 9, col, 0);
  } else if (kind === 'shield') {
    poly(x, [cx, cy - 22, cx + 19, cy - 15, cx + 17, cy + 6, cx, cy + 23, cx - 17, cy + 6, cx - 19, cy - 15]);
    paint(x, col, 2);
    poly(x, [cx, cy - 9, cx + 7, cy, cx, cy + 11, cx - 7, cy]);
    paint(x, dark, 1.5);
  } else if (kind === 'sun') {
    ellipse(x, cx, cy, 13, 13, col, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(x, [cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, cx + Math.cos(a) * 26, cy + Math.sin(a) * 26], col, 4);
    }
  } else if (kind === 'disc') {
    x.beginPath();
    x.arc(cx, cy, 17, 0, Math.PI * 2);
    x.lineWidth = 6; x.strokeStyle = col; x.stroke();
    ellipse(x, cx, cy, 6, 6, col, 0);
  } else if (kind === 'zero') {
    x.beginPath();
    x.ellipse(cx, cy, 16, 20, 0, 0, Math.PI * 2);
    x.lineWidth = 6; x.strokeStyle = col; x.stroke();
    line(x, [cx - 13, cy + 16, cx + 13, cy - 16], col, 6);
  }
  x.restore();
}

function portrait(id) {
  if (cache2[id]) return cache2[id];
  const L = LOOKS[id];
  const B = BACKGROUNDS[id] || { sky: ['#2b1650', '#0d0618'], glow: L.accent, far: '#1c1030', near: '#08040f', emblem: 'crown', tag: id.toUpperCase() };
  const W = 440, H = 300;
  const out = makeCanvas(W, H);
  const x = out.getContext('2d');

  const custom = portraitImages.get(id);
  if (custom) {
    x.drawImage(custom, 0, 0, W, H);
    cache2[id] = out;
    return out;
  }

  // ciel propre au personnage
  x.fillStyle = linear(x, 0, 0, 0, H, [0, B.sky[0], 1, B.sky[1]]);
  x.fillRect(0, 0, W, H);
  x.fillStyle = radial(x, 220, 150, 280, [0, B.glow + '59', 0.55, B.sky[1], 1, B.sky[0]]);
  x.fillRect(0, 0, W, H);

  const r = seeded(hashId(id));

  // sombres étoiles / étincelles
  x.globalAlpha = 0.55;
  for (let i = 0; i < 26; i++) {
    const px = r() * W, py = r() * 190;
    x.fillStyle = i % 3 === 0 ? '#ffffff' : B.glow;
    x.fillRect(px, py, 2, 2);
  }
  x.globalAlpha = 1;

  // soleil / lune / emblemes lumineux en arriere-plan
  if (B.sun) drawEmblem(x, 'sun', 338, 68, B.sun, B.sky[0]);
  else if (B.emblem === 'moon') drawEmblem(x, 'moon', 340, 70, B.glow, B.sky[0]);
  else drawEmblem(x, B.emblem, 352, 86, B.glow, B.sky[0]);

  // piliers de temple (DREAM-E, ROOK) ou skyline de la ville
  if (B.pillars) {
    x.fillStyle = B.far;
    for (const px of [14, 380]) {
      x.fillRect(px, 36, 30, H - 88);
      x.fillRect(px - 6, 24, 42, 14);
      x.fillRect(px - 6, H - 64, 42, 12);
    }
    x.globalAlpha = 0.35; x.fillStyle = B.glow;
    for (const px of [24, 390]) x.fillRect(px, 60, 10, H - 140);
    x.globalAlpha = 1;
  } else {
    let bx = 0;
    while (bx < W) {
      const bw = 30 + r() * 52, bh = 52 + r() * 92;
      x.fillStyle = B.far;
      x.fillRect(bx, H - 64 - bh, bw, bh + 64);
      x.globalAlpha = 0.75; x.fillStyle = B.glow;
      for (let wy = H - 56 - bh; wy < H - 74; wy += 15) {
        if (r() < 0.4) x.fillRect(bx + 5 + r() * (bw - 12), wy, 5, 7);
      }
      x.globalAlpha = 1;
      bx += bw + 4;
    }
  }

  // orage (MꞤÐ) : nuages, pluie et éclairs
  if (B.storm) {
    x.globalAlpha = 0.5; x.fillStyle = '#02040a';
    for (const [cx2, cy2, cr] of [[70, 22, 62], [220, 8, 80], [380, 26, 66]]) {
      x.beginPath(); x.ellipse(cx2, cy2, cr, cr * 0.42, 0, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 0.4; x.strokeStyle = '#7dd7e8'; x.lineWidth = 2;
    for (let i = 0; i < 42; i++) {
      const px = r() * W, py = r() * 210;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px - 7, py + 18); x.stroke();
    }
    x.globalAlpha = 1;
    for (const [bx2, col, lw] of [[70, '#ffd23b', 4], [368, '#19d3e6', 3]]) {
      const pts = [];
      let px = bx2, py = 30;
      pts.push(px, py);
      while (py < 150) { px += (r() - 0.5) * 34; py += 22 + r() * 20; pts.push(px, py); }
      x.save(); x.shadowColor = col; x.shadowBlur = 12;
      line(x, pts, col, lw);
      x.restore();
    }
  }

  // fissures incandescentes (ROOK Obsidienne)
  if (B.cracks) {
    x.save(); x.shadowColor = B.glow; x.shadowBlur = 9;
    for (let i = 0; i < 5; i++) {
      const pts = [];
      let px = 30 + r() * 380, py = H - 46;
      pts.push(px, py);
      for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 46; py -= 8 + r() * 12; pts.push(px, py); }
      line(x, pts, B.glow, 2.4);
    }
    x.restore();
  }

  // sol + liseré lumineux
  x.fillStyle = B.near;
  x.fillRect(0, H - 48, W, 48);
  x.globalAlpha = 0.85; x.fillStyle = B.glow;
  x.fillRect(0, H - 50, W, 3);
  x.globalAlpha = 1;

  // mouvement de graffiti d'origine, en moins
  x.globalAlpha = 0.45;
  for (let i = 0; i < 6; i++) {
    const px = r() * W, py = r() * H;
    lock(x, px, py, px + 50 + r() * 70, py - 50 - r() * 60, 4 + r() * 6, 5, i % 3 === 0 ? B.glow : i % 3 === 1 ? '#0a0612' : '#e9e4f5', 0);
  }
  x.globalAlpha = 1;

  // nom du personnage en graffiti derrière lui (comme sur les fiches)
  x.save();
  x.translate(16, 42);
  x.rotate(-0.04);
  x.textAlign = 'left';
  x.font = (B.tag.length > 6 ? 25 : 33) + 'px "Permanent Marker", cursive';
  x.lineWidth = 10;
  x.strokeStyle = 'rgba(5, 2, 10, 0.7)';
  x.strokeText(B.tag, 0, 0);
  x.fillStyle = B.glow;
  x.fillText(B.tag, 0, 0);
  x.restore();

  const art = makeCanvas(W, H);
  const a = art.getContext('2d');
  a.translate(220, 330);
  a.scale(2.95, 2.95);
  drawHero(a, L, { dir: 'down', anim: 'idle', t: 0.1 });
  x.drawImage(outlined(art, 5, L.rim), 0, 0);
  cache2[id] = out;
  return out;
}

  // src/game/ui.js
  var fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  var img = (id, cls = "") => `<img class="ico ${cls}" src="${iconURL(id)}" alt="">`;
  var coinTag = (v) => `<span class="coin-tag">${img("coin")}<b>${v}</b></span>`;
  var TYPE = { exclusive: "EXCLUSIF", base: "BASE", skin: "SKIN" };
  var PIPS = (n, max) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
  function createUI(root) {
    root.innerHTML = `<canvas class="bg"></canvas><canvas class="game" hidden></canvas><div class="ui"></div><div class="overlay"></div>`;
    const bg = root.querySelector("canvas.bg");
    const cv = root.querySelector("canvas.game");
    const ui = root.querySelector(".ui");
    const overlay = root.querySelector(".overlay");
    let game = null;
    let screen = "";
    let raf = 0;
    let detail = { id: save.selected, anim: "idle", dir: "down" };
    let pending = [];
    let joy = null;
    let introTimer = 0;
    let overlayKind = "";
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (game || screen === "intro") return;
      const t = now / 1e3;
      const w = root.clientWidth, h = root.clientHeight;
      if (bg.width !== w || bg.height !== h) {
        bg.width = w;
        bg.height = h;
      }
      drawMenuBg(bg.getContext("2d"), w, h, t);
      for (const el of ui.querySelectorAll("canvas[data-hero]")) {
        const { hero, anim = "idle", dir = "down" } = el.dataset;
        const key2 = `${anim}_${dir === "left" || dir === "right" ? "side" : dir}`;
        const [row, n] = HERO_ROWS[key2];
        const speed = anim === "run" ? 11 : anim === "attack" ? 11 : 4;
        const f = Math.floor(t * speed) % n;
        const c = el.getContext("2d");
        c.clearRect(0, 0, el.width, el.height);
        c.save();
        if (dir === "left") {
          c.translate(el.width, 0);
          c.scale(-1, 1);
        }
        c.drawImage(heroSheet(hero), f * HERO_CELL.w, row * HERO_CELL.h, HERO_CELL.w, HERO_CELL.h, 0, 0, el.width, el.height);
        c.restore();
      }
    };
    raf = requestAnimationFrame(tick);
    const sprite = (id, cls = "", anim = "idle", dir = "down") => `<canvas class="sprite ${cls}" width="${HERO_CELL.w}" height="${HERO_CELL.h}" data-hero="${id}" data-anim="${anim}" data-dir="${dir}"></canvas>`;
    function intro() {
      screen = "intro";
      bg.getContext("2d").clearRect(0, 0, bg.width, bg.height);
      ui.innerHTML = `<div class="intro" data-a="skip"><p class="l1">DREAM-E PRESENTS</p><p class="l2">A GAME FOR</p><p class="l3">BVL42</p></div>`;
      introTimer = setTimeout(endIntro, 6400);
    }
    function endIntro() {
      clearTimeout(introTimer);
      const el = ui.querySelector(".intro");
      if (!el || el.classList.contains("out")) return;
      el.classList.add("out");
      introTimer = setTimeout(() => {
        save.seenIntro = true;
        persist();
        menu();
      }, 900);
    }
    const header = (title) => `<header class="top"><button class="btn ghost" data-a="menu">‹ Retour</button><h2>${title}</h2>${coinTag(save.coins)}</header>`;
    function menu() {
      screen = "menu";
      setMood("menu");
      const c = rosterById[save.selected];
      const ai = ARENAS.findIndex((a2) => a2.id === save.arena);
      const a = ARENAS[ai];
      const open = save.unlocked.includes(a.id);
      const metaDone = Object.entries(save.meta).reduce((s, [, v]) => s + v, 0);
      const metaMax = Object.values(META).reduce((s, m) => s + m.max, 0);
      const progress = Math.round((save.owned.length / ROSTER.length + save.unlocked.length / ARENAS.length + metaDone / metaMax) / 3 * 100);
      ui.innerHTML = `
    <div class="menu fade">
      <header class="top">
        <button class="progress-chip" data-a="stats"><span>PROGRESSION <b>${progress}%</b></span><i><em style="width:${progress}%"></em></i></button>
        ${coinTag(save.coins)}
      </header>
      <div class="title"><h1>SURVIVOR</h1><span>GAME</span></div>
      <button class="hero-stage" data-a="collection" aria-label="Changer de personnage">
        ${sprite(c.id, "big")}
        <div class="nameplate" style="--c:${c.color}"><b>${c.name}</b><small>${TYPE[c.type]} · ${WEAPONS[c.weapon].name}</small></div>
      </button>
      <div class="menu-bottom">
        <div class="arena-pick" style="--c:${a.accent}">
          <button data-a="arena" data-v="-1" aria-label="Arène précédente">‹</button>
          <div><small>CHAPITRE ${ai + 1} · ${a.sub}</small><b>${a.name}</b><span>${open ? "Boss : " + a.bossName : `🔒 Survis ${fmtTime(UNLOCK_TIME)} dans « ${ARENAS[ai - 1].name} »`}</span></div>
          <button data-a="arena" data-v="1" aria-label="Arène suivante">›</button>
        </div>
        <button class="play" data-a="play" ${open ? "" : "disabled"}>PLAY</button>
        <nav>
          <button data-a="collection">${img("multi")}<span>COLLECTION</span></button>
          <button data-a="upgrades">${img("power")}<span>UPGRADES</span></button>
          <button data-a="stats">${img("chest")}<span>STATS</span></button>
          <button data-a="settings">${img("haste")}<span>SETTINGS</span></button>
        </nav>
        <footer>DREAM-E × BVL42</footer>
      </div>
    </div>`;
    }
    function collection(keepScroll) {
      screen = "collection";
      const y = keepScroll ? ui.querySelector(".scroll")?.scrollTop : 0;
      const d = rosterById[detail.id];
      const owned = save.owned.includes(d.id);
      const action = save.selected === d.id ? `<button class="btn main" disabled>✓ SÉLECTIONNÉ</button>` : owned ? `<button class="btn main" data-a="select" data-v="${d.id}">SÉLECTIONNER</button>` : `<button class="btn main" data-a="buy" data-v="${d.id}" ${save.coins < d.price ? "disabled" : ""}>DÉBLOQUER ${img("coin")} ${d.price}</button>`;
      const card = (r) => `
      <button class="card ${r.type} ${detail.id === r.id ? "active" : ""}" data-a="show" data-v="${r.id}" style="--c:${r.color}">
        <em>${TYPE[r.type]}</em>
        ${sprite(r.id)}
        <b>${r.name}</b>
        <small>${save.selected === r.id ? "✓ Équipé" : save.owned.includes(r.id) ? "Débloqué" : `🔒 ${r.price}`}</small>
      </button>`;
      const group = (title, type) => `<h3>${title}</h3><div class="cards">${ROSTER.filter((r) => r.type === type).map(card).join("")}</div>`;
      const chip = (key2, value, label) => `<button class="chip ${detail[key2] === value ? "on" : ""}" data-a="${key2}" data-v="${value}">${label}</button>`;
      ui.innerHTML = `
    <div class="page">
      ${header("COLLECTION")}
      <div class="scroll"><div class="collection">
        <section class="detail panel" style="--c:${d.color}">
          <div class="art"><canvas class="portrait" width="440" height="300"></canvas><em class="badge">${TYPE[d.type]}</em></div>
          <div class="info">
            <h4>${d.name}</h4>
            <p>${d.desc}</p>
            <p class="perk">★ ${d.perk}</p>
            <p class="line">${img(d.weapon)} ${WEAPONS[d.weapon].name} · ${d.hp} PV</p>
            ${action}
          </div>
          <div class="anim">
            ${sprite(d.id, "preview", detail.anim, detail.dir)}
            <div>
              <div class="chips">${chip("anim", "idle", "Repos")}${chip("anim", "run", "Course")}${chip("anim", "attack", "Attaque")}</div>
              <div class="chips">${chip("dir", "down", "Face")}${chip("dir", "up", "Dos")}${chip("dir", "left", "Gauche")}${chip("dir", "right", "Droite")}</div>
            </div>
          </div>
        </section>
        <section class="list">${group("Skins exclusifs", "exclusive")}${group("Personnages de base", "base")}${group("Skins déblocables", "skin")}</section>
      </div></div>
    </div>`;
      ui.querySelector(".portrait").getContext("2d").drawImage(portrait(d.id), 0, 0);
      if (y) ui.querySelector(".scroll").scrollTop = y;
    }
    function upgrades(keepScroll) {
      screen = "upgrades";
      const y = keepScroll ? ui.querySelector(".scroll")?.scrollTop : 0;
      ui.innerHTML = `
    <div class="page">
      ${header("UPGRADES")}
      <div class="scroll"><p class="hint">Améliorations permanentes, actives dans toutes les parties.</p><div class="grid">
      ${Object.entries(META).map(([id, m]) => {
        const l = save.meta[id] || 0;
        const cost = metaCost(id, l);
        return `<div class="panel up">
          ${img(m.icon, "lg")}
          <div><b>${m.name}</b><small>${m.desc}</small>${PIPS(l, m.max)}</div>
          <button class="btn main" data-a="meta" data-v="${id}" ${l >= m.max || save.coins < cost ? "disabled" : ""}>${l >= m.max ? "MAX" : `${img("coin")} ${cost}`}</button>
        </div>`;
      }).join("")}
      </div></div>
    </div>`;
      if (y) ui.querySelector(".scroll").scrollTop = y;
    }
    function stats() {
      screen = "stats";
      const s = save.stats;
      const cells = [
        ["Parties", s.runs],
        ["Victoires", s.wins],
        ["Ennemis vaincus", s.kills],
        ["Boss vaincus", s.bosses],
        ["Record de survie", fmtTime(s.bestTime)],
        ["Meilleur niveau", s.bestLevel],
        ["Temps de jeu", fmtTime(s.time)],
        ["Pièces gagnées", s.coinsTotal],
        ["Évolutions", s.evolutions],
        ["Collection", `${save.owned.length}/${ROSTER.length}`]
      ];
      ui.innerHTML = `
    <div class="page">
      ${header("PROGRESSION")}
      <div class="scroll">
        <div class="stats">${cells.map(([k, v]) => `<div class="panel"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
        <h3>Arènes</h3>
        <div class="arenas">${ARENAS.map((a, i) => `<div class="panel" style="--c:${a.accent}"><b>${i + 1}. ${a.name}</b><small>${save.unlocked.includes(a.id) ? "Débloquée" : "🔒 Verrouillée"}</small></div>`).join("")}</div>
        <h3>Historique</h3>
        <div class="history">${save.history.length ? save.history.map((h) => `<div class="panel ${h.win ? "win" : ""}"><b>${h.win ? "VICTOIRE" : "DÉFAITE"}</b><span>${h.hero} · ${h.arena}</span><span>${fmtTime(h.time)} · Niv. ${h.level} · ${h.kills} KO</span><span>+${h.coins} pièces · ${h.date}</span></div>`).join("") : '<p class="hint">Aucune partie pour le moment. Lance-toi !</p>'}</div>
      </div>
    </div>`;
    }
    function settings() {
      screen = "settings";
      const s = save.settings;
      const range = (k, label) => `<label class="panel"><span>${label}</span><input type="range" min="0" max="1" step="0.05" value="${s[k]}" data-set="${k}"></label>`;
      const toggle = (k, label) => `<button class="panel toggle" data-a="toggle" data-v="${k}"><span>${label}</span><b class="${s[k] ? "on" : ""}">${s[k] ? "OUI" : "NON"}</b></button>`;
      ui.innerHTML = `
    <div class="page">
      ${header("SETTINGS")}
      <div class="scroll"><div class="settings">
        ${range("music", "Musique")}
        ${range("sfx", "Effets sonores")}
        ${toggle("shake", "Tremblement d’écran")}
        ${toggle("numbers", "Chiffres de dégâts")}
        <button class="panel toggle" data-a="fullscreen"><span>Plein écran</span><b>⛶</b></button>
        <div class="panel help"><b>Contrôles</b><small>ZQSD / WASD ou flèches pour bouger · Échap ou P pour la pause · Sur mobile, glisse le doigt n’importe où : un joystick apparaît. Les attaques sont automatiques.</small></div>
        <button class="btn danger" data-a="reset">Effacer la progression</button>
      </div></div>
    </div>`;
    }
    function start() {
      unlockAudio();
      game?.destroy();
      closeOverlay();
      screen = "game";
      pending = [];
      bg.hidden = true;
      cv.hidden = false;
      const arena = ARENAS.find((a) => a.id === save.arena);
      ui.innerHTML = `
    <div class="hud" style="--c:${arena.accent}">
      <div class="vign-hurt"></div>
      <div class="joy-zone"></div>
      <div class="joy" hidden><i></i></div>
      <div class="hud-top">
        <div class="xp"><em></em></div>
        <div class="row">
          <div class="who"><div class="face"><canvas width="64" height="64"></canvas></div><div><div class="lvl">NIV. <b>1</b></div><div class="hp"><em></em><span></span></div></div></div>
          <div class="timer">00:00</div>
          <div class="right"><div class="counts"><span>☠ <b class="kills">0</b></span><span>${img("coin")}<b class="coins">0</b></span></div><button class="pause" data-a="pause" aria-label="Pause">❚❚</button></div>
        </div>
        <div class="bossbar" hidden><b></b><div><em></em></div></div>
      </div>
      <div class="banner"></div>
      <div class="hud-bottom"><div class="slots weapons"></div><div class="slots passives"></div></div>
    </div>`;
      const el = (s) => ui.querySelector(s);
      const refs = { xp: el(".xp em"), hp: el(".hp em"), hpText: el(".hp span"), lvl: el(".lvl b"), timer: el(".timer"), kills: el(".kills"), coins: el(".coins"), boss: el(".bossbar"), bossName: el(".bossbar b"), bossFill: el(".bossbar em"), wp: el(".weapons"), ps: el(".passives"), banner: el(".banner"), hurt: el(".vign-hurt") };
      const pc = portrait(save.selected);
      el(".face canvas").getContext("2d").drawImage(pc, 128, 78, 176, 176, 0, 0, 64, 64);
      let slotsKey = "";
      game = new Game(cv, { charId: save.selected, arenaId: save.arena }, {
        hud(g) {
          refs.xp.style.width = `${g.xp / g.need * 100}%`;
          refs.hp.style.width = `${Math.max(0, g.player.hp) / g.player.stats.maxHp * 100}%`;
          refs.hpText.textContent = `${Math.ceil(Math.max(0, g.player.hp))} / ${g.player.stats.maxHp}`;
          refs.lvl.textContent = g.level;
          refs.timer.textContent = fmtTime(g.time);
          refs.kills.textContent = g.kills;
          refs.coins.textContent = g.coins;
          const b = g.bosses[g.bosses.length - 1];
          refs.boss.hidden = !b;
          if (b) {
            refs.bossName.textContent = b.name;
            refs.bossFill.style.width = `${Math.max(0, b.hp) / b.maxHp * 100}%`;
          }
          const key2 = g.weapons.map((w) => w.id + w.lvl + w.evo).join() + JSON.stringify(g.passives);
          if (key2 !== slotsKey) {
            slotsKey = key2;
            const slot = (id, n, evo) => `<div class="slot ${evo ? "evo" : ""}">${id ? img(id) + (evo ? "<u>ÉVO</u>" : `<u>${n}</u>`) : ""}</div>`;
            refs.wp.innerHTML = Array.from({ length: 6 }, (_, i) => slot(g.weapons[i]?.id, g.weapons[i]?.lvl, g.weapons[i]?.evo)).join("");
            const p = Object.entries(g.passives);
            refs.ps.innerHTML = Array.from({ length: 6 }, (_, i) => slot(p[i]?.[0], p[i]?.[1])).join("");
          }
        },
        banner(title, sub, danger) {
          refs.banner.innerHTML = `<div class="${danger ? "danger" : ""}"><b>${title}</b><small>${sub || ""}</small></div>`;
        },
        hurt() {
          refs.hurt.classList.remove("on");
          void refs.hurt.offsetWidth;
          refs.hurt.classList.add("on");
        },
        levelUp(choices) {
          endJoy();
          levelUpScreen(choices);
        },
        chest(results2, coins) {
          endJoy();
          chestScreen(results2, coins);
        },
        togglePause() {
          if (overlayKind === "pause") resume();
          else pause();
        },
        pause,
        end: results
      });
      bindJoystick(el(".joy-zone"), el(".joy"));
    }
    function bindJoystick(zone, pad) {
      const knob = pad.firstElementChild;
      zone.addEventListener("pointerdown", (e) => {
        if (joy || game.paused) return;
        joy = { id: e.pointerId, x: e.clientX, y: e.clientY, pad, knob };
        zone.setPointerCapture(e.pointerId);
        const r = root.getBoundingClientRect();
        pad.style.left = `${e.clientX - r.left}px`;
        pad.style.top = `${e.clientY - r.top}px`;
        pad.hidden = false;
        knob.style.transform = "";
      });
      zone.addEventListener("pointermove", (e) => {
        if (!joy || e.pointerId !== joy.id) return;
        const dx = e.clientX - joy.x, dy = e.clientY - joy.y;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(d, 56) / d;
        knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
        const power = d < 8 ? 0 : Math.min(1, d / 40);
        game.input.x = dx / d * power;
        game.input.y = dy / d * power;
      });
      const up = (e) => joy && e.pointerId === joy.id && endJoy();
      zone.addEventListener("pointerup", up);
      zone.addEventListener("pointercancel", up);
    }
    function endJoy() {
      if (joy) joy.pad.hidden = true;
      joy = null;
      if (game) game.input.x = game.input.y = 0;
    }
    function openOverlay(kind, html) {
      overlayKind = kind;
      overlay.innerHTML = `<div class="modal ${kind}">${html}</div>`;
      overlay.classList.add("show");
    }
    function closeOverlay() {
      overlayKind = "";
      overlay.classList.remove("show");
      overlay.innerHTML = "";
    }
    function resume() {
      closeOverlay();
      game?.resume();
    }
    function choiceInfo(c) {
      if (c.kind === "weapon") {
        const w = WEAPONS[c.id];
        return { icon: c.id, name: w.name, tag: c.lvl === 1 ? "NOUVELLE ARME" : `NIVEAU ${c.lvl}`, desc: c.lvl === 1 ? w.desc : "Dégâts et recharge améliorés" + (c.lvl === 3 || c.lvl === 5 ? ", puissance accrue" : ""), hint: `Évolue avec ${PASSIVES[w.req].name}`, hintIcon: w.req, lvl: c.lvl };
      }
      if (c.kind === "passive") {
        const p = PASSIVES[c.id];
        const syn = Object.entries(WEAPONS).find(([id, w]) => w.req === c.id && game.weapons.some((x) => x.id === id));
        return { icon: c.id, name: p.name, tag: c.lvl === 1 ? "NOUVEAU" : `NIVEAU ${c.lvl}`, desc: p.desc, hint: syn ? `Synergie : ${syn[1].name}` : "", hintIcon: syn?.[0], lvl: c.lvl };
      }
      if (c.kind === "evo") {
        const w = WEAPONS[c.id];
        return { icon: c.id, name: w.evo, tag: "ÉVOLUTION", desc: w.evoDesc, hint: `${w.name} + ${PASSIVES[w.req].name}`, hintIcon: w.req, evo: true };
      }
      if (c.kind === "heal") return { icon: "potion", name: "Potion", tag: "SOIN", desc: "Rend 35 % des PV" };
      return { icon: "coin", name: "Bourse", tag: "BUTIN", desc: "+25 pièces" };
    }
    const choiceCard = (c, i, clickable) => {
      const n = choiceInfo(c);
      return `<button class="choice ${n.evo ? "evo" : ""}" ${clickable ? `data-a="choose" data-v="${i}"` : "disabled"} style="--d:${i * 0.08}s">
      ${img(n.icon, "lg")}
      <div><em>${n.tag}</em><b>${n.name}</b><small>${n.desc}</small>${n.hint ? `<span>${img(n.hintIcon)} ${n.hint}</span>` : ""}${n.lvl ? PIPS(n.lvl, MAX_LVL) : ""}</div>
    </button>`;
    };
    function levelUpScreen(choices) {
      pending = choices;
      openOverlay("levelup", `<h2>NIVEAU ${game.level - game.pendingLevels} !</h2><p>Choisis une amélioration</p><div class="choices">${choices.map((c, i) => choiceCard(c, i, true)).join("")}</div>`);
      const m = overlay.firstElementChild;
      m.classList.add("lock");
      setTimeout(() => m.classList.remove("lock"), 350);
    }
    function chestScreen(results2, coins) {
      play("evolve", 0.6);
      openOverlay("chest", `<h2>COFFRE !</h2>${img("chest", "xl")}<div class="choices">${results2.map((c, i) => choiceCard(c, i, false)).join("")}</div><p>+${coins} pièces</p><button class="btn main" data-a="resume">CONTINUER</button>`);
    }
    function pause() {
      if (!game || game.paused || game.over) return;
      game.paused = true;
      endJoy();
      const list = [
        ...game.weapons.map((w) => `<li>${img(w.id)}<span>${w.evo ? WEAPONS[w.id].evo : WEAPONS[w.id].name}</span><b>${w.evo ? "ÉVO" : "Niv. " + w.lvl}</b></li>`),
        ...Object.entries(game.passives).map(([id, l]) => `<li>${img(id)}<span>${PASSIVES[id].name}</span><b>Niv. ${l}</b></li>`)
      ].join("");
      const recipes = game.weapons.filter((w) => !w.evo).map((w) => `<li>${img(w.id)}<span>Niv. ${MAX_LVL} + ${PASSIVES[WEAPONS[w.id].req].name}</span><b>→ ${WEAPONS[w.id].evo}</b></li>`).join("");
      openOverlay("pause", `<h2>PAUSE</h2><ul>${list}</ul>${recipes ? `<h5>Évolutions possibles</h5><ul class="recipes">${recipes}</ul>` : ""}
      <div class="actions"><button class="btn main" data-a="resume">REPRENDRE</button><button class="btn" data-a="play">Recommencer</button><button class="btn danger" data-a="abandon">Abandonner</button></div>`);
    }
    function results(r) {
      endJoy();
      const s = save.stats;
      const ai = ARENAS.findIndex((a) => a.id === save.arena);
      const hero = rosterById[save.selected];
      save.coins += r.coins;
      s.runs++;
      s.wins += r.win ? 1 : 0;
      s.kills += r.kills;
      s.bosses += r.bosses;
      s.time += r.time;
      s.bestTime = Math.max(s.bestTime, r.time);
      s.bestLevel = Math.max(s.bestLevel, r.level);
      s.coinsTotal += r.coins;
      s.evolutions += r.evolutions;
      save.history = [{ win: r.win, time: r.time, level: r.level, kills: r.kills, coins: r.coins, hero: hero.name, arena: ARENAS[ai].name, date: (/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR") }, ...save.history].slice(0, 15);
      let unlocked = "";
      const next = ARENAS[ai + 1];
      if (r.unlock && next && !save.unlocked.includes(next.id)) {
        save.unlocked.push(next.id);
        unlocked = next.name;
      }
      persist();
      openOverlay("results " + (r.win ? "victory" : "defeat"), `
      <h2>${r.win ? "VICTOIRE" : "DÉFAITE"}</h2>
      <p>${r.win ? `${ARENAS[ai].bossName} est tombé.` : "La horde t’a submergé… reviens plus fort."}</p>
      ${sprite(hero.id, "res", r.win ? "attack" : "idle")}
      <div class="summary"><div><small>Survie</small><b>${fmtTime(r.time)}</b></div><div><small>Ennemis</small><b>${r.kills}</b></div><div><small>Niveau</small><b>${r.level}</b></div><div><small>Boss</small><b>${r.bosses}</b></div></div>
      <div class="reward">Récompense ${coinTag("+" + r.coins)}</div>
      ${unlocked ? `<div class="unlock">🔓 Nouvelle arène : <b>${unlocked}</b></div>` : ""}
      <div class="actions"><button class="btn main" data-a="play">REJOUER</button><button class="btn" data-a="quit">Menu principal</button></div>`);
      const el = overlay.querySelector("canvas");
      el.getContext("2d").drawImage(heroSheet(hero.id), 0, r.win ? 0 : HERO_CELL.h * HERO_ROWS.death[0], HERO_CELL.w, HERO_CELL.h, 0, 0, el.width, el.height);
      setMood("menu");
    }
    function quit() {
      game?.destroy();
      game = null;
      closeOverlay();
      cv.hidden = true;
      bg.hidden = false;
      menu();
    }
    const actions = {
      skip: endIntro,
      menu,
      play: () => save.unlocked.includes(save.arena) && start(),
      collection: () => {
        detail = { id: save.selected, anim: "idle", dir: "down" };
        collection();
      },
      upgrades: () => upgrades(),
      stats,
      settings,
      arena: (v) => {
        const i = ARENAS.findIndex((a) => a.id === save.arena);
        save.arena = ARENAS[(i + Number(v) + ARENAS.length) % ARENAS.length].id;
        persist();
        monster(ARENAS.find((a) => a.id === save.arena).boss);
        menu();
      },
      show: (v) => {
        detail.id = v;
        collection(true);
        ui.querySelector(".scroll").scrollTo({ top: 0, behavior: "smooth" });
      },
      anim: (v) => {
        detail.anim = v;
        collection(true);
      },
      dir: (v) => {
        detail.dir = v;
        collection(true);
      },
      select: (v) => {
        save.selected = v;
        persist();
        collection(true);
      },
      buy: (v) => {
        const r = rosterById[v];
        if (save.coins < r.price || save.owned.includes(v)) return;
        save.coins -= r.price;
        save.owned.push(v);
        save.selected = v;
        persist();
        play("evolve");
        collection(true);
      },
      meta: (v) => {
        const l = save.meta[v] || 0;
        const cost = metaCost(v, l);
        if (l >= META[v].max || save.coins < cost) return;
        save.coins -= cost;
        save.meta[v] = l + 1;
        persist();
        play("levelup");
        upgrades(true);
      },
      toggle: (v) => {
        save.settings[v] = !save.settings[v];
        persist();
        settings();
      },
      fullscreen: () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.().catch(() => {
        });
      },
      reset: () => openOverlay("confirm", `<h2>Effacer ?</h2><p>Pièces, déblocages et statistiques seront perdus.</p><div class="actions"><button class="btn danger" data-a="doReset">Oui, effacer</button><button class="btn" data-a="closeOverlay">Annuler</button></div>`),
      doReset: () => {
        resetSave();
        closeOverlay();
        menu();
      },
      closeOverlay,
      pause,
      resume,
      choose: (v) => {
        if (overlayKind !== "levelup" || overlay.firstElementChild.classList.contains("lock")) return;
        const c = pending[Number(v)];
        if (!c) return;
        closeOverlay();
        game.apply(c);
        game.resume();
        play("click");
      },
      abandon: () => {
        closeOverlay();
        game.finish(false);
      },
      quit
    };
    const onClick = (e) => {
      unlockAudio();
      const el = e.target.closest("[data-a]");
      if (!el || el.disabled) return;
      if (el.dataset.a !== "choose") play("click");
      actions[el.dataset.a]?.(el.dataset.v);
    };
    const onInput = (e) => {
      const k = e.target.dataset.set;
      if (!k) return;
      save.settings[k] = Number(e.target.value);
      persist();
      setMusicVolume();
      if (k === "sfx") play("coin");
    };
    const onKey = (e) => {
      unlockAudio();
      if (screen === "intro") return endIntro();
      if (overlayKind === "levelup" && /^(Digit|Numpad)[1-3]$/.test(e.code)) actions.choose(Number(e.code.slice(-1)) - 1);
    };
    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    window.addEventListener("keydown", onKey);
    if (save.seenIntro) menu();
    else intro();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(introTimer);
      game?.destroy();
      root.removeEventListener("click", onClick);
      root.removeEventListener("input", onInput);
      window.removeEventListener("keydown", onKey);
      root.innerHTML = "";
    };
  }

  // src/game/main.js
  function mountGame(root) {
    let dispose = null;
    let dead = false;
    root.classList.add("app");
    const fonts = document.fonts ? Promise.all([document.fonts.load('20px "Permanent Marker"'), document.fonts.load('700 16px "Barlow Condensed"')]).catch(() => {
    }) : Promise.resolve();
    Promise.all([fonts, preload()]).then(() => {
      if (!dead) dispose = createUI(root);
    });
    return () => {
      dead = true;
      dispose?.();
    };
  }

  // <stdin>
  mountGame(document.getElementById("game"));
})();
