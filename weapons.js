// Comportement des 9 armes et de leurs évolutions.
import { TAU, rand, dist2, pick } from './util.js';
import { WEAPONS } from './data.js';
import { icon, glow } from './assets.js';
import { play } from './audio.js';

const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export function updateWeapons(g, dt) {
  const p = g.player;
  for (const w of g.weapons) {
    const def = WEAPONS[w.id];
    w.timer -= dt;
    if (w.id === 'blade') {
      updateBlades(g, w, dt);
      continue;
    }
    if (w.timer > 0) continue;
    const fired = FIRE[w.id](g, w, def.dmg * p.stats.dmg * (1 + 0.25 * (w.lvl - 1)) * (w.evo ? 1.5 : 1));
    let cd = def.cd * p.stats.cd * (1 - 0.06 * (w.lvl - 1));
    if (w.evo) cd *= w.id === 'bolt' ? 0.34 : 0.75;
    w.timer = fired === false ? 0.15 : cd;
  }
}

const FIRE = {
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
      g.fx.push({ type: 'slash', a, r, t: 0, dur: 0.28, color: p.color, flip: Math.random() < 0.5 });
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
    play('slash', 0.5);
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
      g.shots.push({ kind: 'bolt', x: p.x, y: p.y - 20, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: w.evo ? 11 : 8, dmg, life: 1.1, pierce: w.evo ? 3 : w.lvl >= 4 ? 1 : 0, hit: new Set(), color: w.evo ? '#c77dff' : '#46d7ff' });
    }
    g.playerAttack(Math.atan2(targets[0].y - p.y, targets[0].x - p.x));
    play('shoot', 0.35);
  },
  lightning(g, w, dmg) {
    const p = g.player;
    const vis = g.visibleEnemies();
    if (!vis.length) return false;
    const n = (w.evo ? 5 : 1 + Math.floor(w.lvl / 2)) + p.stats.extra;
    for (let i = 0; i < n; i++) {
      const e = pick(vis);
      const R = (w.evo ? 66 : 42) * p.stats.area;
      g.fx.push({ type: 'bolt', x: e.x, y: e.y, t: 0, dur: 0.24, seed: rand(1000), color: w.evo ? '#ffd23f' : '#8fd4ff', r: R });
      g.explode(e.x, e.y, R, dmg, 40);
      if (w.evo) {
        let from = e;
        for (let k = 0; k < 3; k++) {
          const next = g.nearest(from.x, from.y, 180, from);
          if (!next) break;
          g.fx.push({ type: 'arc', x: from.x, y: from.y - 16, x2: next.x, y2: next.y - 16, t: 0, dur: 0.2, seed: rand(1000), color: '#ffe680' });
          g.hurtEnemy(next, dmg * 0.6);
          from = next;
        }
      }
    }
    g.shake(w.evo ? 4 : 2);
    play('zap', 0.5);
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
      const a = base + (i / n) * TAU;
      const s = (w.evo ? 55 : 130) * p.stats.proj;
      g.shots.push({ kind: w.evo ? 'hole' : 'orb', x: p.x, y: p.y - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (w.evo ? 52 : 20 + w.lvl * 2) * p.stats.area, dmg, life: (w.evo ? 3.6 : 2.6) * p.stats.proj, pierce: 999, tick: 0, color: '#d94bff' });
    }
    play('wave', 0.3);
  },
  laser(g, w, dmg) {
    const p = g.player;
    const t = g.nearest(p.x, p.y, 420);
    if (!t) return false;
    const base = Math.atan2(t.y - p.y, t.x - p.x);
    const n = w.evo ? 6 : 1 + (w.lvl >= 3 ? 1 : 0) + (w.lvl >= 5 ? 1 : 0) + p.stats.extra;
    const colors = ['#ff3d71', '#ffb01e', '#f9f871', '#2ee6a8', '#38bdf8', '#b46bff'];
    for (let i = 0; i < n; i++) {
      g.beams.push({ a: base + (i / n) * TAU, spin: w.evo ? 1.5 : 0, len: (420 + w.lvl * 20) * p.stats.area, w: (13 + w.lvl * 2) * (w.evo ? 0.7 : 1), t: 0, dur: (w.evo ? 1.5 : 0.32) * p.stats.proj, dmg, hit: new Map(), color: w.evo ? colors[i] : '#ff3d71' });
    }
    g.playerAttack(base);
    play('laser', 0.45);
  },
  wave(g, w, dmg) {
    const p = g.player;
    const R = (140 + w.lvl * 18) * p.stats.area * (w.evo ? 1.4 : 1);
    const n = w.evo ? 3 : 1;
    for (let i = 0; i < n; i++) g.rings.push({ x: p.x, y: p.y, t: -i * 0.22, dur: 0.45, r: R * (1 - i * 0.12), dmg, hit: new Set(), stun: w.evo ? 0.8 : 0, color: w.evo ? '#ffb347' : '#6fd6ff' });
    g.shake(w.evo ? 5 : 2);
    play('wave', 0.6);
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
      g.shots.push({ kind: w.evo ? 'comet' : 'disc', x: p.x, y: p.y - 14, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: w.evo ? 18 : 12, dmg, life: w.evo ? 4 : 2.2, pierce: 999, bounces: w.evo ? 16 : 2 + w.lvl, hit: new Set(), color: w.evo ? '#ffdd55' : '#3dffa8' });
    }
    play('shoot', 0.4);
  },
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
    play('slash', 0.35);
  }
  w.count = w.evo ? 8 + p.stats.extra : 1 + Math.ceil(w.lvl / 2) + p.stats.extra;
  w.radius = (w.evo ? 118 : 82 + w.lvl * 3) * p.stats.area;
  if (w.active <= 0) return;
  const dmg = WEAPONS.blade.dmg * p.stats.dmg * (1 + 0.25 * (w.lvl - 1)) * (w.evo ? 1.7 : 1);
  for (let i = 0; i < w.count; i++) {
    const a = w.spin + (i / w.count) * TAU;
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

/* ---------- mise à jour des projectiles ---------- */
export function updateShots(g, dt) {
  const p = g.player;
  for (const s of g.shots) {
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.kind === 'orb' || s.kind === 'hole') {
      s.tick -= dt;
      if (s.kind === 'hole') {
        g.forNear(s.x, s.y, 170, (e) => {
          if (e.boss) return;
          const d = Math.hypot(s.x - e.x, s.y - e.y) || 1;
          e.x += ((s.x - e.x) / d) * 150 * dt;
          e.y += ((s.y - e.y) / d) * 150 * dt;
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
      if (s.bounces !== undefined) {
        if (s.bounces-- <= 0) s.life = 0;
        else {
          const next = g.nearest(e.x, e.y, 320, e, s.hit);
          const a = next ? Math.atan2(next.y - 14 - s.y, next.x - s.x) : rand(TAU);
          const v = Math.hypot(s.vx, s.vy);
          s.vx = Math.cos(a) * v;
          s.vy = Math.sin(a) * v;
          if (s.hit.size > 5) s.hit = new Set([e.uid]);
        }
      } else if (s.pierce-- <= 0) s.life = 0;
    });
  }
  g.shots = g.shots.filter((s) => s.life > 0);

  for (const l of g.lobs) {
    l.t += dt;
    if (l.t < l.dur) continue;
    g.explode(l.x1, l.y1, l.r, l.dmg, 200);
    g.boom(l.x1, l.y1, l.r, l.evo ? '#ff5adf' : '#ff9a2e');
    if (l.evo && !l.child) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        g.newLobs.push({ x0: l.x1, y0: l.y1, x1: l.x1 + Math.cos(a) * 130, y1: l.y1 + Math.sin(a) * 130, t: 0, dur: 0.4, r: 60 * p.stats.area, dmg: l.dmg * 0.45, child: true, evo: true });
      }
    }
    play('boom', 0.6);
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
      g.hurtEnemy(e, r.dmg, ((e.x - r.x) / (d || 1)) * 380, ((e.y - r.y) / (d || 1)) * 380);
      if (r.stun && !e.boss) e.stun = r.stun;
    });
  }
  g.rings = g.rings.filter((r) => r.t < r.dur);
}

/* ---------- rendu des armes ---------- */
export function drawGroundWeapons(g, c) {
  c.save();
  c.globalCompositeOperation = 'lighter';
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
    c.strokeStyle = '#fff';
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

/** Effets propres aux skins exclusifs : éclats rouges (BVL42), couronne violette (DREAM-E). */
function signature(c, id, r, k) {
  if (id !== 'bvl42' && id !== 'dreame') return;
  c.fillStyle = id === 'bvl42' ? '#e0193c' : '#a24bff';
  for (let i = 0; i < 5; i++) {
    const a = -1 + i * 0.5;
    const d = r * (1.05 + k * 0.35 + (i % 2) * 0.08);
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
  if (id !== 'dreame') return;
  c.strokeStyle = '#c99bff';
  c.lineWidth = 3;
  c.save();
  c.translate(r * 0.9, 0);
  c.rotate(Math.PI / 2);
  c.beginPath();
  [[-13, 6], [-15, -9], [-6, -1], [0, -13], [6, -1], [15, -9], [13, 6]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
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

export function drawWeapons(g, c) {
  const p = g.player;
  // lames orbitales
  for (const w of g.weapons) {
    if (w.id !== 'blade' || !(w.active > 0)) continue;
    const img = icon('blade');
    if (w.evo) {
      c.strokeStyle = 'rgba(255,214,90,0.35)';
      c.lineWidth = 8;
      c.beginPath();
      c.arc(p.x, p.y - 16, w.radius, 0, TAU);
      c.stroke();
    }
    for (let i = 0; i < w.count; i++) {
      const a = w.spin + (i / w.count) * TAU;
      const x = p.x + Math.cos(a) * w.radius, y = p.y - 16 + Math.sin(a) * w.radius;
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = w.evo ? 'rgba(255,200,60,0.5)' : 'rgba(110,210,255,0.45)';
      c.lineWidth = 12;
      c.beginPath();
      c.arc(p.x, p.y - 16, w.radius, a - 0.55, a - 0.08);
      c.stroke();
      c.drawImage(glow(w.evo ? '#ffc23c' : '#48b8ff'), x - 30, y - 30, 60, 60);
      c.globalCompositeOperation = 'source-over';
      c.save();
      c.translate(x, y);
      c.rotate(a + Math.PI - 0.75);
      const s = w.evo ? 66 : 52;
      c.drawImage(img, -s / 2, -s / 2, s, s);
      c.restore();
    }
  }

  for (const f of g.fx) {
    const k = f.t / f.dur;
    if (f.type === 'slash') {
      c.save();
      c.translate(p.x, p.y - 18);
      c.rotate(f.a + (k - 0.5) * 0.9 * (f.flip ? -1 : 1));
      const r = f.r * (0.7 + Math.min(1, k * 2.2) * 0.3);
      c.globalAlpha = 1 - k * k;
      crescent(c, r * 1.04, 1.25, 0.5);
      c.fillStyle = f.color;
      c.fill();
      crescent(c, r, 1.08, 0.3);
      c.fillStyle = '#ffffff';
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
    } else if (f.type === 'bolt' || f.type === 'arc') {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 1 - k;
      const [x0, y0, x1, y1] = f.type === 'bolt' ? [f.x + 30, f.y - 420, f.x, f.y] : [f.x, f.y, f.x2, f.y2];
      jag(c, x0, y0, x1, y1, f.seed, f.t);
      c.strokeStyle = f.color;
      c.lineWidth = 11;
      c.stroke();
      c.strokeStyle = '#fff';
      c.lineWidth = 3.5;
      c.stroke();
      if (f.type === 'bolt') c.drawImage(glow(f.color), f.x - f.r * 1.4, f.y - f.r, f.r * 2.8, f.r * 2);
      c.restore();
    }
  }

  for (const b of g.beams) {
    const k = b.t / b.dur;
    const wide = b.w * Math.sin(Math.min(1, k * 1.15) * Math.PI) + 2;
    c.save();
    c.translate(p.x, p.y - 20);
    c.rotate(b.a);
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = b.color;
    c.globalAlpha = 0.35;
    c.globalAlpha = 0.22;
    c.fillRect(14, -wide * 1.3, b.len, wide * 2.6);
    c.globalAlpha = 0.65;
    c.fillRect(14, -wide * 0.75, b.len, wide * 1.5);
    c.fillStyle = '#fff';
    c.fillRect(14, -wide * 0.3, b.len, wide * 0.6);
    c.drawImage(glow(b.color), -wide * 2 + 16, -wide * 2, wide * 4, wide * 4);
    c.drawImage(glow(b.color), b.len - wide * 2, -wide * 2, wide * 4, wide * 4);
    c.restore();
  }

  for (const s of g.shots) {
    const a = Math.atan2(s.vy, s.vx);
    c.save();
    c.translate(s.x, s.y);
    if (s.kind === 'bolt') {
      c.rotate(a);
      c.globalCompositeOperation = 'lighter';
      c.drawImage(glow(s.color), -s.r * 5, -s.r * 1.4, s.r * 6.5, s.r * 2.8);
      c.drawImage(glow(s.color), -s.r * 1.6, -s.r * 1.6, s.r * 3.2, s.r * 3.2);
      c.fillStyle = '#fff';
      c.beginPath();
      c.ellipse(0, 0, s.r, s.r * 0.45, 0, 0, TAU);
      c.fill();
    } else if (s.kind === 'orb' || s.kind === 'hole') {
      const pulse = 1 + Math.sin(g.time * 12) * 0.07;
      const r = s.r * pulse * Math.min(1, s.life * 3);
      c.globalCompositeOperation = 'lighter';
      c.drawImage(glow(s.color), -r * 2, -r * 2, r * 4, r * 4);
      c.globalCompositeOperation = 'source-over';
      if (s.kind === 'hole') {
        c.fillStyle = '#07010f';
        c.beginPath();
        c.arc(0, 0, r * 0.62, 0, TAU);
        c.fill();
      }
      c.strokeStyle = '#ffd9ff';
      c.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        c.rotate(g.time * 2 + i);
        c.beginPath();
        c.ellipse(0, 0, r * 1.1, r * 0.34, 0, 0.3, 4);
        c.stroke();
      }
    } else {
      c.globalCompositeOperation = 'lighter';
      const d = s.r * 2;
      for (let i = 1; i < 5; i++) {
        c.globalAlpha = 0.6 - i * 0.12;
        c.drawImage(glow(s.color), -Math.cos(a) * i * 12 - d, -Math.sin(a) * i * 12 - d, d * 2, d * 2);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      c.rotate(g.time * 18);
      c.drawImage(icon('ricochet'), -s.r * 1.6, -s.r * 1.6, s.r * 3.2, s.r * 3.2);
    }
    c.restore();
  }

  for (const l of g.lobs) {
    const k = l.t / l.dur;
    const x = l.x0 + (l.x1 - l.x0) * k;
    const y = l.y0 + (l.y1 - l.y0) * k - Math.sin(k * Math.PI) * 90;
    c.strokeStyle = 'rgba(255,190,80,0.35)';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(l.x1, l.y1, l.r * k, l.r * k * 0.8, 0, 0, TAU);
    c.stroke();
    c.save();
    c.translate(x, y);
    c.rotate(k * 8);
    const s = l.child ? 22 : 34;
    c.drawImage(icon('bomb'), -s / 2, -s / 2, s, s);
    c.restore();
  }
}
