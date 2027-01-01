// Boucle de jeu : joueur, vagues, collisions, butin, montée de niveau et rendu.
import { TAU, clamp, rand, pick, dist2, seeded, radial } from './util.js';
import { ARENAS, ENEMY_TYPES, WEAPONS, PASSIVES, MAX_LVL, RUN_LENGTH, UNLOCK_TIME, rosterById } from './data.js';
import { heroSheet, monster, ground, prop, icon, glow } from './assets.js';
import { HERO_CELL, HERO_ROWS } from './art/sheets.js';
import { updateWeapons, updateShots, drawWeapons, drawGroundWeapons } from './weapons.js';
import { spawnBoss, updateBoss } from './bosses.js';
import { save } from './save.js';
import { play, setMood } from './audio.js';

const CELL = 64;
const HERO_SCALE = 0.84 / HERO_CELL.scale;
const PROP_CELL = 380;

export class Game {
  constructor(canvas, { charId, arenaId }, hooks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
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
    this.revives = this.meta('revive');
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
    this.grid = new Map();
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
    this.keys = new Set();
    this.props = new Map();

    this.player = { x: 0, y: 0, hp: 1, face: 0, dir: 'down', flip: false, moving: false, anim: 0, atk: 0, inv: 0, color: this.char.color, stats: {} };
    this.recompute();
    this.player.hp = this.player.stats.maxHp;
    this.addWeapon(this.char.weapon);

    this.sheet = heroSheet(this.char.id);
    this.groundPattern = this.ctx.createPattern(ground(this.arena.id), 'repeat');
    const en = this.arena.enemies;
    for (const id of Object.values(en)) monster(id);
    // pré-rendu des 3 boss de la partie pour éviter un à-coup à leur apparition
    for (const o of [1, 2, 0]) monster(ARENAS[(this.arenaIndex + o) % ARENAS.length].boss);

    this.ambient = Array.from({ length: 45 }, () => ({ x: rand(1), y: rand(1), s: rand(1.5, 4), v: rand(0.01, 0.05), p: rand(TAU) }));
    this.resize = this.resize.bind(this);
    this.onKey = this.onKey.bind(this);
    window.addEventListener('resize', this.resize);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKey);
    this.onBlur = () => {
      this.keys.clear();
      if (!this.paused && !this.over) this.hooks.pause();
    };
    window.addEventListener('blur', this.onBlur);
    this.resize();
    this.announce(this.arena.name, 'Survis 8 minutes et abats le boss');
    setMood('game');
    this.last = performance.now();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onKey);
    window.removeEventListener('blur', this.onBlur);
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
    const down = e.type === 'keydown';
    if (down && (e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
      this.hooks.togglePause();
      return;
    }
    // e.code = position physique : ZQSD (AZERTY) et WASD (QWERTY) donnent les mêmes codes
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
    const M = this.meta;
    const p = this.player;
    const oldMax = p.stats.maxHp;
    p.stats = {
      maxHp: c.hp + M('vitality') * 10 + L('heart') * 20,
      regen: L('heart') * 0.5,
      dmg: c.dmg * (1 + 0.05 * M('might')) * (1 + 0.12 * L('power')) * (1 + 0.04 * L('multi')),
      cd: c.cd * (1 - 0.03 * M('rhythm')) * (1 - 0.08 * L('haste')),
      area: 1 + 0.12 * L('area'),
      speed: c.speed * (1 + 0.03 * M('agility')) * (1 + 0.08 * L('boots')),
      magnet: 100 * (1 + 0.15 * M('reach')) * (1 + 0.35 * L('magnet')),
      armor: (1 - 0.04 * M('guard')) * (1 - 0.08 * L('armor')),
      extra: Math.floor(L('multi') / 2),
      proj: 1 + 0.12 * L('lens'),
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
    for (const w of this.weapons) if (this.canEvolve(w)) out.push({ kind: 'evo', id: w.id });
    const pool = [];
    for (const w of this.weapons) if (!w.evo && w.lvl < MAX_LVL) pool.push({ kind: 'weapon', id: w.id, lvl: w.lvl + 1, weight: 3 });
    if (this.weapons.length < 6)
      for (const id of Object.keys(WEAPONS)) if (!this.weapons.some((w) => w.id === id)) pool.push({ kind: 'weapon', id, lvl: 1, weight: this.weapons.length < 3 ? 1.6 : 0.9 });
    const owned = Object.keys(this.passives).length;
    for (const id of Object.keys(PASSIVES)) {
      const l = this.passives[id] || 0;
      if (l >= MAX_LVL || (!l && owned >= 6)) continue;
      const synergy = this.weapons.some((w) => WEAPONS[w.id].req === id);
      pool.push({ kind: 'passive', id, lvl: l + 1, weight: l ? 2 : synergy ? 2 : 1 });
    }
    while (out.length < count && pool.length) {
      let r = Math.random() * pool.reduce((s, o) => s + o.weight, 0);
      const i = pool.findIndex((o) => (r -= o.weight) <= 0);
      out.push(pool.splice(Math.max(0, i), 1)[0]);
    }
    while (out.length < 3) out.push(out.some((o) => o.kind === 'heal') ? { kind: 'coins', id: 'coin' } : { kind: 'heal', id: 'potion' });
    return out.slice(0, count);
  }

  apply(choice) {
    if (choice.kind === 'weapon') {
      const w = this.weapons.find((x) => x.id === choice.id);
      if (w) w.lvl = Math.min(MAX_LVL, w.lvl + 1);
      else this.addWeapon(choice.id);
    } else if (choice.kind === 'passive') {
      this.passives[choice.id] = (this.passives[choice.id] || 0) + 1;
      this.recompute();
    } else if (choice.kind === 'evo') {
      const w = this.weapons.find((x) => x.id === choice.id);
      w.evo = true;
      w.timer = 0;
      this.evolutions++;
      this.announce(WEAPONS[w.id].evo, 'ÉVOLUTION !');
      this.burst(this.player.x, this.player.y - 30, '#ffd23f', 60, 420);
      play('evolve');
    } else if (choice.kind === 'heal') this.heal(this.player.stats.maxHp * 0.35);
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
        if (cell) for (const e of cell) if (e.hp > 0) fn(e);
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
    return this.enemies
      .filter((e) => e.hp > 0 && dist2(x, y, e.x, e.y) < max * max)
      .sort((a, b) => dist2(x, y, a.x, a.y) - dist2(x, y, b.x, b.y))
      .slice(0, n);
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
    this.fx.push({ type: 'boom', x, y, r, t: 0, dur: 0.38, color });
    this.burst(x, y, color, 14, r * 4);
    this.shake(3);
  }

  explode(x, y, r, dmg, knock) {
    this.forNear(x, y, r + 60, (e) => {
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < r + e.r) this.hurtEnemy(e, dmg, ((e.x - x) / (d || 1)) * knock, ((e.y - y) / (d || 1)) * knock);
    });
  }

  hazard(h) {
    this.hazards.push({ t: 0, color: '#ff3048', ...h });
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
    if (p.hp - before >= 1) this.texts.push({ x: p.x, y: p.y - 86, text: '+' + Math.round(p.hp - before), color: '#5dff9b', life: 0.8, size: 20 });
  }

  hurtPlayer(dmg) {
    const p = this.player;
    if (p.inv > 0 || this.dying) return;
    const v = dmg * p.stats.armor;
    p.hp -= v;
    p.inv = 0.65;
    this.hooks.hurt();
    this.shake(7);
    this.burst(p.x, p.y - 30, '#ff3864', 10, 200);
    this.texts.push({ x: p.x, y: p.y - 86, text: '-' + Math.round(v), color: '#ff5470', life: 0.7, size: 22 });
    play('hurt', 0.8);
    if (p.hp > 0) return;
    if (this.revives > 0) {
      this.revives--;
      p.hp = p.stats.maxHp * 0.6;
      p.inv = 3;
      this.rings.push({ x: p.x, y: p.y, t: 0, dur: 0.6, r: 360, dmg: 400, hit: new Set(), stun: 1.5, color: '#ffe27a' });
      this.announce('SECONDE CHANCE', 'Tu te relèves !');
      play('evolve');
    } else {
      p.hp = 0;
      this.dying = 1.6;
      play('lose');
    }
  }

  hurtEnemy(e, dmg, kx = 0, ky = 0) {
    if (e.hp <= 0) return;
    const crit = Math.random() < 0.1;
    const v = dmg * rand(0.9, 1.1) * (crit ? 1.8 : 1);
    e.hp -= v;
    e.flash = 0.09;
    const mass = e.boss ? 0.02 : e.type === 'tank' || e.type === 'elite' ? 0.25 : 1;
    e.kx += kx * mass;
    e.ky += ky * mass;
    if (save.settings.numbers && this.texts.length < 70) this.texts.push({ x: e.x + rand(-10, 10), y: e.y - 40 * (e.boss ? 3 : 1), text: String(Math.round(v)), color: crit ? '#ffd23f' : '#ffffff', life: 0.55, size: crit ? 20 : 14 });
    play('hit', 0.18);
    if (e.hp <= 0) this.killEnemy(e);
  }

  killEnemy(e) {
    this.kills++;
    this.burst(e.x, e.y - 18, e.boss ? '#ffd23f' : e.type === 'bomber' ? '#ff8a2e' : this.player.color, e.boss ? 80 : 7, e.boss ? 500 : 170);
    this.fx.push({ type: 'poof', x: e.x, y: e.y - 16, r: e.r * 1.6, t: 0, dur: 0.3 });
    const drop = (kind, value, spread = 0) => this.pickups.push({ kind, value, x: e.x + rand(-spread, spread), y: e.y + rand(-spread, spread), vx: 0, vy: 0, pull: false });
    if (e.boss) {
      this.bossKills++;
      this.bosses = this.bosses.filter((b) => b !== e);
      this.shake(14);
      this.boom(e.x, e.y - 40, 170, '#ffd23f');
      play('boom');
      if (e.final) {
        this.coins += Math.round(150 * this.arena.mult);
        this.won = 2.2;
        this.bullets = [];
        this.hazards = [];
        play('win');
        return;
      }
      setMood('game');
      for (let i = 0; i < 14; i++) drop('coin', 4, 90);
      for (let i = 0; i < 12; i++) drop('xp', Math.ceil(e.xp / 12), 90);
      drop('chest', 1);
      drop('potion', 1, 50);
      return;
    }
    if (e.type === 'elite') {
      drop('chest', 0);
      drop('xp', e.xp, 30);
      for (let i = 0; i < 4; i++) drop('coin', 3, 40);
      return;
    }
    drop('xp', e.xp);
    const r = Math.random();
    if (r < 0.045) drop('coin', 1, 12);
    else if (r < 0.056) drop('potion', 1);
    else if (r < 0.0585) drop('magnetItem', 1);
    else if (r < 0.0605) drop('bombItem', 1);
    // évite l'accumulation de gemmes
    if (this.pickups.length > 420) {
      const i = this.pickups.findIndex((q) => q.kind === 'xp');
      const old = this.pickups.splice(i, 1)[0];
      const other = this.pickups.find((q) => q.kind === 'xp');
      if (old && other) other.value += old.value;
    }
  }

  /* ------------------------------------------------ apparitions ------------------------------------------------ */
  dmgScale() {
    return (1 + (this.time / 60) * 0.09) * Math.sqrt(this.arena.mult);
  }

  spawnEnemy(type, x, y) {
    const T = ENEMY_TYPES[type === 'extra' ? 'grunt' : type];
    const m = this.time / 60;
    const scale = this.arena.mult * (1 + m * 0.28 + m * m * 0.045);
    if (x === undefined) {
      const a = rand(TAU);
      const R = Math.hypot(this.vw, this.vh) / 2 + 50;
      x = this.player.x + Math.cos(a) * R;
      y = this.player.y + Math.sin(a) * R;
    }
    const extra = type === 'extra';
    const hp = T.hp * scale * (extra ? 1.5 : 1);
    this.enemies.push({
      uid: ++this.uid, type: extra ? 'grunt' : type, sprite: this.arena.enemies[type], x, y, hp, maxHp: hp,
      speed: T.speed * rand(0.9, 1.1) * (extra ? 1.25 : 1) * (1 + m * 0.02), dmg: T.dmg * this.dmgScale(), xp: T.xp, r: T.r,
      ai: T.ai, scale: type === 'elite' ? 1.05 : 1, vx: 0, kx: 0, ky: 0, flash: 0, anim: rand(1), stun: 0, cool: rand(1, 3), fuse: 0, dash: 0,
    });
  }

  director(dt) {
    const t = this.time;
    const finalStarted = this.bossStage >= 3;
    const schedule = [150, 300, RUN_LENGTH];
    if (this.bossStage < 3 && t >= schedule[this.bossStage]) {
      const rank = this.bossStage++;
      const i = rank === 2 ? this.arenaIndex : (this.arenaIndex + rank + 1) % ARENAS.length;
      spawnBoss(this, ARENAS[i].boss, rank);
      setMood('boss');
    }
    const cap = Math.min(240, 16 + t * 0.55) * (this.bosses.length ? 0.45 : 1);
    this.spawnAcc += dt * Math.min(26, 1.1 + t / 40 + Math.max(0, t - 180) / 22) * (finalStarted ? 0.5 : 1);
    while (this.spawnAcc >= 1) {
      this.spawnAcc--;
      if (this.enemies.length >= cap) continue;
      const pool = ['grunt', 'grunt', 'grunt', 'grunt'];
      if (t > 25) pool.push('fast');
      if (t > 45) pool.push('extra', 'extra');
      if (t > 90) pool.push('tank');
      if (t > 120) pool.push('ranged');
      if (t > 165) pool.push('bomber');
      if (t > 240) pool.push('fast', 'tank', 'ranged');
      this.spawnEnemy(pick(pool));
    }
    if (t >= this.nextWave && !finalStarted) {
      this.nextWave += 45;
      const n = Math.min(60, 18 + Math.floor(t / 10));
      const R = Math.hypot(this.vw, this.vh) / 2 + 30;
      if (Math.random() < 0.5) {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
          this.spawnEnemy(t > 200 ? 'grunt' : 'fast', this.player.x + Math.cos(a) * R, this.player.y + Math.sin(a) * R);
        }
        this.announce('ENCERCLEMENT', 'Perce la ligne !');
      } else {
        const a = rand(TAU);
        for (let i = 0; i < n; i++) this.spawnEnemy(i % 3 ? 'grunt' : 'fast', this.player.x + Math.cos(a) * R + rand(-140, 140), this.player.y + Math.sin(a) * R + rand(-140, 140));
        this.announce('HORDE EN APPROCHE', 'Une vague déferle');
      }
    }
    if (t >= this.nextElite && !finalStarted) {
      this.nextElite += 80;
      this.spawnEnemy('elite');
      this.announce('CHEVALIER D’ÉLITE', 'Il garde un coffre', true);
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

    // déplacement
    const k = this.keys;
    let mx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let my = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0);
    if (!mx && !my) {
      mx = this.input.x;
      my = this.input.y;
    }
    const len = Math.hypot(mx, my);
    p.moving = len > 0.12;
    if (p.moving) {
      const s = p.stats.speed * Math.min(1, len);
      p.x += (mx / len) * s * dt;
      p.y += (my / len) * s * dt;
      if (p.atk <= 0) p.face = Math.atan2(my, mx);
      if (Math.random() < dt * 9) this.parts.push({ x: p.x + rand(-8, 8), y: p.y + 2, vx: -mx * 20, vy: -20, life: 0.4, max: 0.4, size: 9, color: this.char.type === 'exclusive' ? p.color : '#b8aecb' });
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
      if (h.type === 'circle') {
        if (dist2(h.x, h.y, p.x, p.y) < (h.r + 10) ** 2) this.hurtPlayer(h.dmg);
        this.boom(h.x, h.y, h.r, h.color);
        play('boom', 0.5);
      } else {
        const cx = Math.cos(h.a), cy = Math.sin(h.a), dx = p.x - h.x, dy = p.y - h.y;
        const along = dx * cx + dy * cy;
        if (along > 0 && along < h.len && Math.abs(dx * cy - dy * cx) < h.w + 10) this.hurtPlayer(h.dmg);
        h.beam = 0.3;
        this.shake(5);
        play('laser', 0.6);
      }
    }
    this.hazards = this.hazards.filter((h) => !h.done || (h.beam > 0 && (h.beam -= dt) > 0));

    this.updatePickups(dt);
    this.updateFx(dt);

    if (this.pendingLevels > 0 && !this.paused && !this.won && !this.dying) {
      this.pendingLevels--;
      this.paused = true;
      play('levelup');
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
      const damp = Math.pow(0.002, dt);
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
        if (e.ai === 'swarm') {
          const w = Math.sin(this.time * 5 + e.uid) * 0.6;
          [ux, uy] = [ux - uy * w, uy + ux * w];
        } else if (e.ai === 'ranged') {
          if (d < 190) sp = -sp * 0.7;
          else if (d < 260) sp = 0;
          e.cool -= dt;
          if (e.cool <= 0 && d < 380) {
            e.cool = 2.8;
            const a = Math.atan2(dy, dx);
            this.bullets.push({ x: e.x, y: e.y - 30, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: 7, life: 4, dmg: e.dmg, color: '#ff4fd8' });
          }
        } else if (e.ai === 'bomber') {
          if (e.fuse > 0) {
            sp = 0;
            e.fuse -= dt;
            e.flash = Math.sin(e.fuse * 40) > 0 ? 0.01 : 0;
            if (e.fuse <= 0) {
              this.boom(e.x, e.y - 12, 88, '#ff8a2e');
              if (d < 92) this.hurtPlayer(e.dmg);
              this.explode(e.x, e.y, 88, 50 * this.arena.mult, 250);
              if (e.hp > 0) this.hurtEnemy(e, 1e9);
              play('boom', 0.7);
              continue;
            }
          } else if (d < 60) {
            e.fuse = 0.65;
            this.hazard({ type: 'circle', x: e.x, y: e.y, r: 88, delay: 0.65, dmg: 0 });
          }
        } else if (e.ai === 'elite') {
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
        // les ennemis très éloignés sont replacés autour du joueur
        if (d > far) {
          const a = rand(TAU);
          e.x = p.x + Math.cos(a) * (far - 260);
          e.y = p.y + Math.sin(a) * (far - 260);
          continue;
        }
        e.x += ux * sp * dt;
        e.y += uy * sp * dt;
        e.vx = dx;
        // séparation entre ennemis
        let n = 0;
        this.forNear(e.x, e.y, e.r, (o) => {
          if (o === e || n > 5) return;
          const ox = e.x - o.x, oy = e.y - o.y;
          const dd = ox * ox + oy * oy;
          const min = (e.r + o.r) * 0.85;
          if (dd < min * min && dd > 0.01) {
            n++;
            const l = Math.sqrt(dd);
            const push = ((min - l) / l) * 0.28 * (o.r > e.r ? 1.5 : 0.8);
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
      const auto = q.kind === 'xp' || q.kind === 'coin';
      if (!q.pull && d < (auto ? p.stats.magnet : 44)) {
        q.pull = true;
        q.speed = -140;
      }
      if (this.won && auto) q.pull = true;
      if (!q.pull) continue;
      q.speed = Math.min(900, (q.speed || 0) + 1500 * dt);
      q.x += (dx / d) * q.speed * dt;
      q.y += (dy / d) * q.speed * dt;
      if (d > 22) continue;
      q.got = true;
      if (q.kind === 'xp') {
        this.gainXp(q.value);
        play('gem', 0.35);
      } else if (q.kind === 'coin') {
        this.coins += q.value;
        play('coin', 0.4);
      } else if (q.kind === 'potion') {
        this.heal(p.stats.maxHp * 0.3);
        play('levelup', 0.5);
      } else if (q.kind === 'magnetItem') {
        for (const o of this.pickups) if (o.kind === 'xp' || o.kind === 'coin') o.pull = true;
        play('wave', 0.6);
      } else if (q.kind === 'bombItem') {
        for (const e of this.visibleEnemies()) this.hurtEnemy(e, e.boss ? e.maxHp * 0.05 : 400 * this.arena.mult);
        this.fx.push({ type: 'flash', t: 0, dur: 0.4 });
        this.shake(12);
        play('boom');
      } else if (q.kind === 'chest') {
        this.openChest(q.value === 1);
      }
    }
    this.pickups = this.pickups.filter((q) => !q.got);
  }

  gainXp(v) {
    this.xp += v * (1 + 0.06 * this.meta('wisdom'));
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
    const coins = Math.round((this.coins + this.kills / 25 + this.time / 12) * (1 + 0.1 * this.meta('greed')));
    this.over = { win, time: this.time, kills: this.kills, level: this.level, coins, bosses: this.bossKills, evolutions: this.evolutions, unlock: win || this.time >= UNLOCK_TIME };
    this.paused = true;
    this.hooks.end(this.over);
  }

  /* ------------------------------------------------ rendu ------------------------------------------------ */
  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    const dt = clamp((now - this.last) / 1000, 0, 0.033);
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
    const key = cx + ',' + cy;
    let list = this.props.get(key);
    if (!list) {
      const r = seeded((cx * 92837111) ^ (cy * 689287499) ^ (this.arenaIndex * 7919 + 13));
      list = [];
      const n = r() < 0.25 ? 0 : r() < 0.7 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const id = this.arena.props[Math.floor(r() * this.arena.props.length)];
        const x = (cx + 0.12 + r() * 0.76) * PROP_CELL, y = (cy + 0.12 + r() * 0.76) * PROP_CELL;
        if (Math.hypot(x, y) > 140) list.push({ id, x, y, s: 0.85 + r() * 0.3, flip: r() < 0.5 });
      }
      this.props.set(key, list);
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
            p.x += (dx / d) * (R - d);
            p.y += ((dy / d) * (R - d)) / 1.6;
          }
        }
  }

  shadow(c, x, y, r) {
    c.fillStyle = 'rgba(4,2,10,0.38)';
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
    // halo du héros
    c.strokeStyle = p.color;
    c.globalAlpha = 0.55 + Math.sin(this.time * 4) * 0.15;
    c.lineWidth = 2.5;
    c.beginPath();
    c.ellipse(p.x, p.y + 2, 30, 12, 0, 0, TAU);
    c.stroke();
    c.globalAlpha = 1;

    // objets au sol
    for (const q of this.pickups) {
      if (!vis(q.x, q.y, 40)) continue;
      const id = q.kind === 'xp' ? (q.value >= 20 ? 'gem3' : q.value >= 3 ? 'gem2' : 'gem1') : q.kind;
      const size = q.kind === 'xp' ? (q.value >= 20 ? 40 : q.value >= 3 ? 30 : 24) : q.kind === 'coin' ? 26 : q.kind === 'chest' ? 58 : 38;
      const bob = Math.sin(this.time * 4 + q.x * 0.1) * 3;
      if (q.kind === 'chest' || q.kind === 'magnetItem' || q.kind === 'bombItem' || q.kind === 'potion') c.drawImage(glow('#ffd23f'), q.x - size, q.y - size, size * 2, size * 2);
      c.drawImage(icon(id), q.x - size / 2, q.y - size / 2 - 6 + bob, size, size);
    }

    for (const it of list) {
      if (it.prop) {
        const o = it.prop;
        const img = prop(o.id);
        const s = (o.s / 1.5) * 0.95;
        // transparence quand le décor masque le héros
        if (o.y > p.y && o.y - p.y < 110 && Math.abs(o.x - p.x) < 45) c.globalAlpha = 0.45;
        c.save();
        c.translate(o.x, o.y);
        c.scale(o.flip ? -s : s, s);
        c.drawImage(img, -150, -250);
        c.restore();
        c.globalAlpha = 1;
      } else if (it.enemy) this.drawEnemy(c, it.enemy);
      else this.drawPlayer(c);
    }

    drawWeapons(this, c);
    this.drawFx(c);

    for (const b of this.bullets) {
      c.globalCompositeOperation = 'lighter';
      c.drawImage(glow(b.color), b.x - b.r * 2.6, b.y - b.r * 2.6, b.r * 5.2, b.r * 5.2);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = b.color;
      c.strokeStyle = '#fff';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(b.x, b.y, b.r * 0.75, 0, TAU);
      c.fill();
      c.stroke();
    }

    c.textAlign = 'center';
    c.lineJoin = 'round';
    for (const t of this.texts) {
      c.globalAlpha = Math.min(1, t.life * 3);
      c.font = `700 ${t.size}px "Barlow Condensed", sans-serif`;
      c.lineWidth = 3.5;
      c.strokeStyle = '#150a1f';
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
        p.dir = 'side';
        p.flip = cx < 0;
      } else {
        p.dir = cy < 0 ? 'up' : 'down';
        p.flip = false;
      }
    }
    let key, frame;
    if (this.dying) {
      key = this.dying > 1.25 ? 'hit' : 'death';
      frame = 0;
    } else if (p.inv > 0.5 && p.inv < 0.7) {
      key = 'hit';
      frame = 0;
    } else if (p.atk > 0) {
      key = 'attack_' + p.dir;
      frame = Math.min(4, Math.floor((1 - p.atk / 0.26) * 5));
    } else {
      key = (p.moving && !this.paused ? 'run_' : 'idle_') + p.dir;
      frame = Math.floor(p.anim * HERO_ROWS[key][1]) % HERO_ROWS[key][1];
    }
    const [row] = HERO_ROWS[key];
    const { w, h, footX, footY } = HERO_CELL;
    c.save();
    c.translate(p.x, p.y + 2);
    c.scale((p.flip ? -1 : 1) * HERO_SCALE, HERO_SCALE);
    if (p.inv > 0 && !this.dying && Math.floor(p.inv * 16) % 2) c.globalAlpha = 0.45;
    c.drawImage(this.sheet, frame * w, row * h, w, h, -footX, -footY, w, h);
    c.restore();
    if (!this.dying) {
      const bw = 52, k = clamp(p.hp / p.stats.maxHp, 0, 1);
      c.fillStyle = '#150a1f';
      c.fillRect(p.x - bw / 2 - 2, p.y + 16, bw + 4, 9);
      c.fillStyle = k > 0.35 ? '#5dff8f' : '#ff3d5e';
      c.fillRect(p.x - bw / 2, p.y + 18, bw * k, 5);
    }
  }

  drawEnemy(c, e) {
    const m = monster(e.sprite);
    const frame = e.stun > 0 ? 0 : Math.floor(e.anim * m.frames) % m.frames;
    const k = e.scale / m.s;
    c.save();
    c.translate(e.x, e.y);
    if (e.type === 'elite') c.drawImage(glow('#ff3048'), -55, -40, 110, 60);
    c.scale((e.vx < 0 ? -1 : 1) * k, k);
    c.drawImage(m.sheet, frame * m.w, 0, m.w, m.h, -m.w / 2, -m.footY, m.w, m.h);
    if (e.flash > 0) {
      c.globalAlpha = 0.75;
      c.drawImage(m.flash, frame * m.w, 0, m.w, m.h, -m.w / 2, -m.footY, m.w, m.h);
    }
    c.restore();
    if (e.type === 'elite' || (e.type === 'tank' && e.hp < e.maxHp)) {
      const bw = e.r * 2, y = e.y + 8;
      c.fillStyle = '#150a1f';
      c.fillRect(e.x - bw / 2 - 1, y - 1, bw + 2, 6);
      c.fillStyle = '#ff4a5e';
      c.fillRect(e.x - bw / 2, y, (bw * Math.max(0, e.hp)) / e.maxHp, 4);
    }
  }

  drawHazards(c) {
    for (const h of this.hazards) {
      const k = Math.min(1, h.t / h.delay);
      c.save();
      if (h.type === 'circle') {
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
          c.globalCompositeOperation = 'lighter';
          c.fillRect(0, -h.w, h.len, h.w * 2);
          c.fillStyle = '#fff';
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
      if (f.type === 'boom') {
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = 1 - k;
        const r = f.r * (0.5 + k * 0.7);
        c.drawImage(glow(f.color), f.x - r * 1.5, f.y - r * 1.5, r * 3, r * 3);
        c.strokeStyle = '#fff';
        c.lineWidth = 8 * (1 - k);
        c.beginPath();
        c.arc(f.x, f.y, r, 0, TAU);
        c.stroke();
        // éclats en étoile
        c.fillStyle = f.color;
        c.beginPath();
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * TAU + f.x;
          const rr = i % 2 ? r * 0.45 : r * (0.9 + ((i * 7) % 5) * 0.08);
          c.lineTo(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr);
        }
        c.fill();
        c.restore();
      } else if (f.type === 'poof') {
        c.globalAlpha = 1 - k;
        c.fillStyle = '#eee6ff';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + f.x;
          c.beginPath();
          c.arc(f.x + Math.cos(a) * f.r * k, f.y + Math.sin(a) * f.r * k, f.r * 0.32 * (1 - k), 0, TAU);
          c.fill();
        }
        c.globalAlpha = 1;
      }
    }
    c.globalCompositeOperation = 'lighter';
    for (const q of this.parts) {
      const s = q.size * (q.life / q.max) * 1.6;
      c.drawImage(glow(q.color), q.x - s, q.y - s, s * 2, s * 2);
    }
    c.globalCompositeOperation = 'source-over';
  }

  drawAtmosphere(c) {
    const { w, h, dpr } = this;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!this.vignette || this.vkey !== w + 'x' + h) {
      this.vkey = w + 'x' + h;
      const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) / 2);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, this.arena.fog);
      this.vignette = g;
      this.light = radial(c, w / 2, h / 2, Math.min(w, h) * 0.45, [0, 'rgba(255,240,220,0.07)', 1, 'rgba(255,240,220,0)']);
    }
    c.fillStyle = this.light;
    c.fillRect(0, 0, w, h);
    c.fillStyle = this.vignette;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const img = glow(this.arena.particle);
    for (const a of this.ambient) {
      const x = (((a.x * w - this.player.x * 0.25 + Math.sin(this.time + a.p) * 20) % w) + w) % w;
      const y = (((a.y * h - this.player.y * 0.25 - this.time * a.v * h) % h) + h) % h;
      c.globalAlpha = 0.5 + Math.sin(this.time * 2 + a.p) * 0.3;
      c.drawImage(img, x - a.s * 2, y - a.s * 2, a.s * 4, a.s * 4);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    // flèches vers les boss et coffres hors écran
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
      c.strokeStyle = '#150a1f';
      c.lineWidth = 3;
      c.fill();
      c.stroke();
      c.restore();
    };
    for (const b of this.bosses) arrow(b, '#ff3d5e');
    for (const q of this.pickups) if (q.kind === 'chest') arrow(q, '#ffd23f');
    const flash = this.fx.find((f) => f.type === 'flash');
    if (flash) {
      c.fillStyle = `rgba(255,245,220,${1 - flash.t / flash.dur})`;
      c.fillRect(0, 0, w, h);
    }
  }
}
