// Toutes les données d'équilibrage du jeu.

export const ROSTER = [
  { id: 'bvl42', name: 'BVL42', type: 'exclusive', price: 0, weapon: 'slash', color: '#dfe9ff', hp: 110, speed: 190, dmg: 1.1, cd: 1, desc: 'Regard bleu, mèches rouges et blanches. Lames de lune blanches.', perk: '+10 % dégâts · +10 PV' },
  { id: 'dreame', name: 'DREAM-E', type: 'exclusive', price: 0, weapon: 'slash', color: '#b46bff', hp: 100, speed: 198, dmg: 1, cd: 0.9, desc: 'Le roi à la couronne violette. Croissants d’énergie violette.', perk: '-10 % recharge · +4 % vitesse' },
  { id: 'kai', name: 'KAI', type: 'base', price: 0, weapon: 'bolt', color: '#ffd35a', hp: 100, speed: 196, dmg: 1, cd: 1, desc: 'Coureur des toits, toujours un casque sur les oreilles.', perk: 'Polyvalent' },
  { id: 'nova', name: 'NOVA', type: 'base', price: 600, weapon: 'lightning', color: '#6fe6ff', hp: 85, speed: 208, dmg: 1.12, cd: 0.95, desc: 'Manipule la foudre depuis la cité haute.', perk: '+12 % dégâts · fragile' },
  { id: 'rook', name: 'ROOK', type: 'base', price: 1400, weapon: 'wave', color: '#ffcf5a', hp: 150, speed: 172, dmg: 1, cd: 1, desc: 'Gardien en armure. Chaque pas fait trembler le sol.', perk: '+50 PV · lent' },
  { id: 'kai_neon', name: 'KAI Néon', type: 'skin', price: 900, weapon: 'ricochet', color: '#3dffd0', hp: 100, speed: 200, dmg: 1.02, cd: 0.98, desc: 'Tenue fluo des nuits de la ville.', perk: 'Démarre avec le Disque rebondissant' },
  { id: 'nova_dusk', name: 'NOVA Crépuscule', type: 'skin', price: 1800, weapon: 'laser', color: '#ff9a6b', hp: 95, speed: 205, dmg: 1.12, cd: 0.95, desc: 'Les couleurs du dernier soleil.', perk: 'Démarre avec le Rayon laser' },
  { id: 'rook_obsidian', name: 'ROOK Obsidienne', type: 'skin', price: 2800, weapon: 'blade', color: '#ff5a5a', hp: 160, speed: 178, dmg: 1.08, cd: 1, desc: 'Armure forgée dans la pierre noire.', perk: 'Démarre avec les Lames orbitales' },
  { id: 'mad', name: 'MAD', type: 'exclusive', price: 0, weapon: 'lightning', color: '#22d0e0', hp: 95, speed: 212, dmg: 1.12, cd: 0.95, desc: 'Chasseur de tempêtes au chapeau cornu. Griffes d’éclairs jaune et cyan.', perk: '+12 % dégâts · très rapide' },
  { id: 'kcoe', name: 'K-CØE', type: 'exclusive', price: 0, weapon: 'slash', color: '#a855f7', hp: 105, speed: 192, dmg: 1.08, cd: 0.88, desc: 'Fantôme violet au halo brisé. Croissants de vide pourpre.', perk: '-12 % recharge · +8 % dégâts' },
];
export const rosterById = Object.fromEntries(ROSTER.map((r) => [r.id, r]));

export const MAX_LVL = 5;
export const WEAPONS = {
  slash: { name: 'Croissant', evo: 'Lune Royale', req: 'heart', cd: 0.95, dmg: 24, desc: 'Un arc tranchant balaie devant toi.', evoDesc: 'Quadruple croissant géant qui soigne.' },
  blade: { name: 'Lames orbitales', evo: 'Couronne de Lames', req: 'area', cd: 4.6, dmg: 13, desc: 'Des épées tournent autour de toi.', evoDesc: 'Anneau permanent de lames dorées.' },
  bolt: { name: 'Traits d’énergie', evo: 'Salve Spectrale', req: 'haste', cd: 1.0, dmg: 16, desc: 'Projectiles vers les ennemis proches.', evoDesc: 'Torrent de traits perforants.' },
  lightning: { name: 'Éclairs', evo: 'Tempête Divine', req: 'power', cd: 2.1, dmg: 32, desc: 'La foudre frappe des ennemis au hasard.', evoDesc: 'Éclairs en chaîne dévastateurs.' },
  bomb: { name: 'Grenades', evo: 'Supernova', req: 'armor', cd: 2.4, dmg: 34, desc: 'Lance des grenades explosives.', evoDesc: 'Explosions géantes à fragmentation.' },
  orb: { name: 'Sphère d’énergie', evo: 'Trou Noir', req: 'magnet', cd: 3.4, dmg: 11, desc: 'Sphère lente qui traverse tout.', evoDesc: 'Aspire et broie les ennemis.' },
  laser: { name: 'Rayon laser', evo: 'Rayon Prisme', req: 'lens', cd: 3.0, dmg: 28, desc: 'Un faisceau transperce la horde.', evoDesc: 'Six faisceaux arc-en-ciel rotatifs.' },
  wave: { name: 'Onde de choc', evo: 'Séisme', req: 'boots', cd: 3.6, dmg: 24, desc: 'Une onde repousse les ennemis.', evoDesc: 'Triple onde qui étourdit.' },
  ricochet: { name: 'Disque rebond', evo: 'Comète Infinie', req: 'multi', cd: 2.2, dmg: 17, desc: 'Un disque rebondit d’ennemi en ennemi.', evoDesc: 'Comètes qui rebondissent sans fin.' },
};

export const PASSIVES = {
  power: { name: 'Poing de fer', desc: '+12 % de dégâts' },
  haste: { name: 'Chrono', desc: '-8 % de temps de recharge' },
  multi: { name: 'Multiplicateur', desc: '+1 projectile aux niveaux 2 et 4, +4 % dégâts', max: 5 },
  area: { name: 'Amplificateur', desc: '+12 % portée et zone d’effet' },
  boots: { name: 'Baskets', desc: '+8 % vitesse de déplacement' },
  heart: { name: 'Cœur vaillant', desc: '+20 PV max et régénération' },
  magnet: { name: 'Aimant', desc: '+35 % distance de ramassage' },
  armor: { name: 'Bouclier', desc: '-8 % de dégâts subis' },
  lens: { name: 'Lentille', desc: '+12 % vitesse et durée des tirs' },
};

export const META = {
  might: { name: 'Puissance', icon: 'power', desc: '+5 % dégâts', max: 10, cost: 80 },
  vitality: { name: 'Vitalité', icon: 'heart', desc: '+10 PV max', max: 10, cost: 70 },
  agility: { name: 'Agilité', icon: 'boots', desc: '+3 % vitesse', max: 6, cost: 100 },
  guard: { name: 'Garde', icon: 'armor', desc: '-4 % dégâts subis', max: 6, cost: 120 },
  rhythm: { name: 'Cadence', icon: 'haste', desc: '-3 % recharge', max: 6, cost: 130 },
  reach: { name: 'Attraction', icon: 'magnet', desc: '+15 % ramassage', max: 5, cost: 60 },
  greed: { name: 'Fortune', icon: 'coin', desc: '+10 % pièces', max: 8, cost: 90 },
  wisdom: { name: 'Sagesse', icon: 'gem2', desc: '+6 % expérience', max: 6, cost: 110 },
  revive: { name: 'Seconde chance', icon: 'potion', desc: 'Ressuscite une fois par partie', max: 1, cost: 1200 },
};
export const metaCost = (id, lvl) => Math.round(META[id].cost * (1 + lvl * 0.75));

// hp, speed, dmg, xp, radius, comportement
export const ENEMY_TYPES = {
  grunt: { hp: 18, speed: 58, dmg: 6, xp: 1, r: 15, ai: 'chase' },
  fast: { hp: 10, speed: 122, dmg: 5, xp: 1, r: 12, ai: 'swarm' },
  tank: { hp: 95, speed: 40, dmg: 16, xp: 4, r: 25, ai: 'chase' },
  ranged: { hp: 30, speed: 55, dmg: 10, xp: 3, r: 15, ai: 'ranged' },
  bomber: { hp: 22, speed: 92, dmg: 24, xp: 2, r: 15, ai: 'bomber' },
  elite: { hp: 520, speed: 66, dmg: 22, xp: 30, r: 30, ai: 'elite' },
};

export const ARENAS = [
  { id: 'urban', name: 'Quartier Graffiti', sub: 'Arène urbaine', accent: '#ffb63b', fog: 'rgba(20,14,40,0.45)', particle: '#ffd08a',
    props: ['barrel', 'crates', 'lamp', 'barrier'], boss: 'boss_titan', bossName: 'LE TITAN DE BÉTON',
    enemies: { grunt: 'ghoul_urban', fast: 'imp', tank: 'golem', ranged: 'cultist', bomber: 'bomber', elite: 'knight', extra: 'zombie' }, mult: 1 },
  { id: 'dark', name: 'Terres Mortes', sub: 'Terrain sombre', accent: '#ff5a4a', fog: 'rgba(12,2,8,0.6)', particle: '#ff7a45',
    props: ['deadtree', 'tomb', 'skulls', 'rock'], boss: 'boss_reaper', bossName: 'LE FAUCHEUR',
    enemies: { grunt: 'ghoul_dark', fast: 'imp', tank: 'golem', ranged: 'cultist', bomber: 'bomber', elite: 'knight', extra: 'wraith' }, mult: 1.3 },
  { id: 'violet', name: 'Sanctuaire Violet', sub: 'Zone mystérieuse', accent: '#c06bff', fog: 'rgba(30,0,60,0.5)', particle: '#d59bff',
    props: ['crystals', 'obelisk', 'brazier', 'pillar'], boss: 'boss_queen', bossName: 'LA REINE DU VIDE',
    enemies: { grunt: 'ghoul', fast: 'imp', tank: 'golem_violet', ranged: 'cultist', bomber: 'bomber', elite: 'knight', extra: 'wraith' }, mult: 1.65 },
  { id: 'future', name: 'Station Néon', sub: 'Arène futuriste', accent: '#3ee8ff', fog: 'rgba(0,10,35,0.45)', particle: '#7ff3ff',
    props: ['pylon', 'console', 'container', 'battery'], boss: 'boss_omega', bossName: 'OMÉGA-42',
    enemies: { grunt: 'ghoul_future', fast: 'drone', tank: 'golem', ranged: 'turret', bomber: 'bomber', elite: 'knight', extra: 'drone' }, mult: 2.05 },
  { id: 'nature', name: 'Forêt Ancienne', sub: 'Environnement naturel', accent: '#8fe06a', fog: 'rgba(5,30,20,0.4)', particle: '#eaff9a',
    props: ['tree', 'bush', 'boulder', 'stump', 'mushrooms', 'tree'], boss: 'boss_beast', bossName: 'LA BÊTE ANCIENNE',
    enemies: { grunt: 'shroom', fast: 'wolf', tank: 'golem', ranged: 'cultist', bomber: 'bomber', elite: 'knight', extra: 'wolf' }, mult: 2.5 },
];
export const BOSS_NAMES = Object.fromEntries(ARENAS.map((a) => [a.boss, a.bossName]));

export const RUN_LENGTH = 480; // boss final à 8:00
export const UNLOCK_TIME = 240; // survivre 4:00 débloque l'arène suivante
