// Boss : machine à états avec attaques télégraphiées et deuxième phase.
import { TAU, rand, pick } from './util.js';
import { BOSS_NAMES } from './data.js';
import { play } from './audio.js';

const SETS = {
  boss_titan: ['slam', 'charge', 'radial', 'slam'],
  boss_reaper: ['charge', 'spiral', 'summon', 'slam'],
  boss_queen: ['spiral', 'rain', 'summon', 'radial'],
  boss_omega: ['beam', 'radial', 'rain', 'spiral'],
  boss_beast: ['charge', 'charge', 'slam', 'summon'],
};
const BULLET = { boss_titan: '#ff9a2e', boss_reaper: '#ff3d63', boss_queen: '#d35bff', boss_omega: '#3ee8ff', boss_beast: '#ffd23f' };

export function spawnBoss(g, id, rank) {
  const hp = [1800, 8000, 36000][rank] * Math.pow(g.arena.mult, 0.85);
  const a = rand(TAU);
  const e = {
    uid: ++g.uid, boss: true, final: rank === 2, sprite: id, type: 'boss', name: BOSS_NAMES[id], x: g.player.x + Math.cos(a) * 420, y: g.player.y + Math.sin(a) * 320,
    hp, maxHp: hp, r: 52, speed: 52 + rank * 5, dmg: (13 + rank * 4) * g.dmgScale(), xp: 60 + rank * 40, vx: 0, vy: 0, kx: 0, ky: 0, flash: 0, anim: 0, stun: 0,
    scale: rank === 0 ? 0.88 : rank === 1 ? 1 : 1.15, rank, state: 'move', st: 2, step: 0, enraged: false,
  };
  g.enemies.push(e);
  g.bosses.push(e);
  g.announce(e.name, rank === 2 ? 'BOSS FINAL' : 'BOSS', true);
  g.shake(9);
  play('boss', 0.9);
  return e;
}

function bullet(g, e, a, speed) {
  g.bullets.push({ x: e.x, y: e.y - 60 * e.scale, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 9, life: 5, dmg: e.dmg * 0.6, color: BULLET[e.sprite] });
}

export function updateBoss(g, e, dt) {
  const p = g.player;
  const dx = p.x - e.x, dy = p.y - e.y;
  const d = Math.hypot(dx, dy) || 1;
  if (!e.enraged && e.hp < e.maxHp * 0.5) {
    e.enraged = true;
    e.speed *= 1.3;
    g.announce('ENRAGÉ !', e.name, true);
    g.burst(e.x, e.y - 60, '#ff3048', 40, 360);
    g.shake(12);
    play('boss', 0.8);
  }
  e.st -= dt;
  const move = (s) => {
    e.x += (dx / d) * s * dt;
    e.y += (dy / d) * s * dt;
    e.vx = dx;
  };
  const rest = () => {
    e.state = 'move';
    e.st = e.enraged ? 1.4 : 2.4;
  };
  // rattrape le joueur s'il s'éloigne trop
  if (d > 750 && e.state === 'move') move(e.speed * 4);

  if (e.state === 'move') {
    move(e.speed);
    if (e.st > 0) return;
    const set = SETS[e.sprite];
    const atk = set[e.step++ % set.length];
    e.state = atk;
    e.count = 0;
    if (atk === 'slam') {
      g.hazard({ type: 'circle', x: p.x, y: p.y, r: e.enraged ? 165 : 135, delay: 1.05, dmg: e.dmg * 1.2 });
      e.st = 1.3;
    } else if (atk === 'charge') {
      e.ang = Math.atan2(dy, dx);
      g.hazard({ type: 'line', x: e.x, y: e.y, a: e.ang, len: 520, w: 48, delay: 0.85, dmg: 0 });
      e.st = 0.85;
    } else if (atk === 'beam') {
      const a = Math.atan2(dy, dx);
      for (const off of e.enraged ? [-0.5, 0, 0.5] : [0]) g.hazard({ type: 'line', x: e.x, y: e.y, a: a + off, len: 750, w: 30, delay: 1.1, dmg: e.dmg * 1.1, color: BULLET[e.sprite] });
      e.st = 1.5;
    } else if (atk === 'radial') e.st = 0.5;
    else if (atk === 'spiral') {
      e.st = 2.4;
      e.ang = rand(TAU);
      e.tick = 0;
    } else if (atk === 'rain') {
      e.st = 2;
      e.tick = 0;
    } else e.st = 0.7;
    return;
  }

  switch (e.state) {
    case 'charge':
      if (e.st <= 0) {
        e.state = 'dash';
        e.st = 0.62;
        play('wave', 0.7);
      }
      break;
    case 'dash':
      e.x += Math.cos(e.ang) * 820 * dt;
      e.y += Math.sin(e.ang) * 820 * dt;
      e.vx = Math.cos(e.ang);
      g.burst(e.x, e.y, '#ffffff', 2, 80);
      if (e.st <= 0) {
        g.shake(8);
        if (e.enraged && e.count++ < 2) {
          e.ang = Math.atan2(p.y - e.y, p.x - e.x);
          g.hazard({ type: 'line', x: e.x, y: e.y, a: e.ang, len: 520, w: 48, delay: 0.5, dmg: 0 });
          e.state = 'charge';
          e.st = 0.5;
        } else rest();
      }
      break;
    case 'radial':
      if (e.st <= 0) {
        const n = e.enraged ? 20 : 14;
        for (let i = 0; i < n; i++) bullet(g, e, (i / n) * TAU + e.count * 0.16, 190);
        play('zap', 0.5);
        if (++e.count >= (e.enraged ? 4 : 2)) rest();
        else e.st = 0.55;
      }
      break;
    case 'spiral':
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = 0.11;
        e.ang += 0.33;
        for (let i = 0; i < (e.enraged ? 4 : 2); i++) bullet(g, e, e.ang + (i * TAU) / (e.enraged ? 4 : 2), 175);
      }
      if (e.st <= 0) rest();
      break;
    case 'rain':
      e.tick -= dt;
      if (e.tick <= 0) {
        e.tick = e.enraged ? 0.18 : 0.3;
        const near = e.count++ % 3 === 0;
        g.hazard({ type: 'circle', x: p.x + (near ? 0 : rand(-260, 260)), y: p.y + (near ? 0 : rand(-260, 260)), r: 68, delay: 0.9, dmg: e.dmg * 0.8, color: BULLET[e.sprite] });
      }
      if (e.st <= 0) rest();
      break;
    case 'summon':
      if (e.st <= 0) {
        const types = pick([['grunt'], ['fast'], ['grunt', 'fast']]);
        const n = e.enraged ? 14 : 9;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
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
