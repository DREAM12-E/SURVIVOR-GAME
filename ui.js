// Interface : présentation, menu, collection, améliorations, progression, options et HUD.
import { Game } from './engine.js';
import { ROSTER, rosterById, ARENAS, WEAPONS, PASSIVES, META, metaCost, MAX_LVL, UNLOCK_TIME } from './data.js';
import { save, persist, resetSave } from './save.js';
import { heroSheet, iconURL, monster } from './assets.js';
import { HERO_CELL, HERO_ROWS } from './art/sheets.js';
import { drawMenuBg } from './art/menubg.js';
import { portrait } from './art/portrait.js';
import { play, unlockAudio, setMood, setMusicVolume } from './audio.js';

const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const img = (id, cls = '') => `<img class="ico ${cls}" src="${iconURL(id)}" alt="">`;
const coinTag = (v) => `<span class="coin-tag">${img('coin')}<b>${v}</b></span>`;
const TYPE = { exclusive: 'EXCLUSIF', base: 'BASE', skin: 'SKIN' };
const PIPS = (n, max) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

export function createUI(root) {
  root.innerHTML = `<canvas class="bg"></canvas><canvas class="game" hidden></canvas><div class="ui"></div><div class="overlay"></div>`;
  const bg = root.querySelector('canvas.bg');
  const cv = root.querySelector('canvas.game');
  const ui = root.querySelector('.ui');
  const overlay = root.querySelector('.overlay');
  let game = null;
  let screen = '';
  let raf = 0;
  let detail = { id: save.selected, anim: 'idle', dir: 'down' };
  let pending = [];
  let joy = null;
  let introTimer = 0;
  let overlayKind = '';

  /* ------------------------------------------ boucle des aperçus ------------------------------------------ */
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (game || screen === 'intro') return;
    const t = now / 1000;
    const w = root.clientWidth, h = root.clientHeight;
    if (bg.width !== w || bg.height !== h) {
      bg.width = w;
      bg.height = h;
    }
    drawMenuBg(bg.getContext('2d'), w, h, t);
    for (const el of ui.querySelectorAll('canvas[data-hero]')) {
      const { hero, anim = 'idle', dir = 'down' } = el.dataset;
      const key = `${anim}_${dir === 'left' || dir === 'right' ? 'side' : dir}`;
      const [row, n] = HERO_ROWS[key];
      const speed = anim === 'run' ? 11 : anim === 'attack' ? 11 : 4;
      const f = Math.floor(t * speed) % n;
      const c = el.getContext('2d');
      c.clearRect(0, 0, el.width, el.height);
      c.save();
      if (dir === 'left') {
        c.translate(el.width, 0);
        c.scale(-1, 1);
      }
      c.drawImage(heroSheet(hero), f * HERO_CELL.w, row * HERO_CELL.h, HERO_CELL.w, HERO_CELL.h, 0, 0, el.width, el.height);
      c.restore();
    }
  };
  raf = requestAnimationFrame(tick);

  const sprite = (id, cls = '', anim = 'idle', dir = 'down') => `<canvas class="sprite ${cls}" width="${HERO_CELL.w}" height="${HERO_CELL.h}" data-hero="${id}" data-anim="${anim}" data-dir="${dir}"></canvas>`;

  /* ------------------------------------------ présentation ------------------------------------------ */
  function intro() {
    screen = 'intro';
    bg.getContext('2d').clearRect(0, 0, bg.width, bg.height);
    ui.innerHTML = `<div class="intro" data-a="skip"><p class="l1">DREAM-E PRESENTS</p><p class="l2">A GAME FOR</p><p class="l3">BVL42</p></div>`;
    introTimer = setTimeout(endIntro, 6400);
  }
  function endIntro() {
    clearTimeout(introTimer);
    const el = ui.querySelector('.intro');
    if (!el || el.classList.contains('out')) return;
    el.classList.add('out');
    introTimer = setTimeout(() => {
      save.seenIntro = true;
      persist();
      menu();
    }, 900);
  }

  /* ------------------------------------------ menu principal ------------------------------------------ */
  const header = (title) => `<header class="top"><button class="btn ghost" data-a="menu">‹ Retour</button><h2>${title}</h2>${coinTag(save.coins)}</header>`;

  function menu() {
    screen = 'menu';
    setMood('menu');
    const c = rosterById[save.selected];
    const ai = ARENAS.findIndex((a) => a.id === save.arena);
    const a = ARENAS[ai];
    const open = save.unlocked.includes(a.id);
    const metaDone = Object.entries(save.meta).reduce((s, [, v]) => s + v, 0);
    const metaMax = Object.values(META).reduce((s, m) => s + m.max, 0);
    const progress = Math.round(((save.owned.length / ROSTER.length + save.unlocked.length / ARENAS.length + metaDone / metaMax) / 3) * 100);
    ui.innerHTML = `
    <div class="menu fade">
      <header class="top">
        <button class="progress-chip" data-a="stats"><span>PROGRESSION <b>${progress}%</b></span><i><em style="width:${progress}%"></em></i></button>
        ${coinTag(save.coins)}
      </header>
      <div class="title"><h1>SURVIVOR</h1><span>GAME</span></div>
      <button class="hero-stage" data-a="collection" aria-label="Changer de personnage">
        ${sprite(c.id, 'big')}
        <div class="nameplate" style="--c:${c.color}"><b>${c.name}</b><small>${TYPE[c.type]} · ${WEAPONS[c.weapon].name}</small></div>
      </button>
      <div class="menu-bottom">
        <div class="arena-pick" style="--c:${a.accent}">
          <button data-a="arena" data-v="-1" aria-label="Arène précédente">‹</button>
          <div><small>CHAPITRE ${ai + 1} · ${a.sub}</small><b>${a.name}</b><span>${open ? 'Boss : ' + a.bossName : `🔒 Survis ${fmtTime(UNLOCK_TIME)} dans « ${ARENAS[ai - 1].name} »`}</span></div>
          <button data-a="arena" data-v="1" aria-label="Arène suivante">›</button>
        </div>
        <button class="play" data-a="play" ${open ? '' : 'disabled'}>PLAY</button>
        <nav>
          <button data-a="collection">${img('multi')}<span>COLLECTION</span></button>
          <button data-a="upgrades">${img('power')}<span>UPGRADES</span></button>
          <button data-a="stats">${img('chest')}<span>STATS</span></button>
          <button data-a="settings">${img('haste')}<span>SETTINGS</span></button>
        </nav>
        <footer>DREAM-E × BVL42</footer>
      </div>
    </div>`;
  }

  /* ------------------------------------------ collection ------------------------------------------ */
  function collection(keepScroll) {
    screen = 'collection';
    const y = keepScroll ? ui.querySelector('.scroll')?.scrollTop : 0;
    const d = rosterById[detail.id];
    const owned = save.owned.includes(d.id);
    const action = save.selected === d.id
      ? `<button class="btn main" disabled>✓ SÉLECTIONNÉ</button>`
      : owned
        ? `<button class="btn main" data-a="select" data-v="${d.id}">SÉLECTIONNER</button>`
        : `<button class="btn main" data-a="buy" data-v="${d.id}" ${save.coins < d.price ? 'disabled' : ''}>DÉBLOQUER ${img('coin')} ${d.price}</button>`;
    const card = (r) => `
      <button class="card ${r.type} ${detail.id === r.id ? 'active' : ''}" data-a="show" data-v="${r.id}" style="--c:${r.color}">
        <em>${TYPE[r.type]}</em>
        ${sprite(r.id)}
        <b>${r.name}</b>
        <small>${save.selected === r.id ? '✓ Équipé' : save.owned.includes(r.id) ? 'Débloqué' : `🔒 ${r.price}`}</small>
      </button>`;
    const group = (title, type) => `<h3>${title}</h3><div class="cards">${ROSTER.filter((r) => r.type === type).map(card).join('')}</div>`;
    const chip = (key, value, label) => `<button class="chip ${detail[key] === value ? 'on' : ''}" data-a="${key}" data-v="${value}">${label}</button>`;
    ui.innerHTML = `
    <div class="page">
      ${header('COLLECTION')}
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
            ${sprite(d.id, 'preview', detail.anim, detail.dir)}
            <div>
              <div class="chips">${chip('anim', 'idle', 'Repos')}${chip('anim', 'run', 'Course')}${chip('anim', 'attack', 'Attaque')}</div>
              <div class="chips">${chip('dir', 'down', 'Face')}${chip('dir', 'up', 'Dos')}${chip('dir', 'left', 'Gauche')}${chip('dir', 'right', 'Droite')}</div>
            </div>
          </div>
        </section>
        <section class="list">${group('Skins exclusifs', 'exclusive')}${group('Personnages de base', 'base')}${group('Skins déblocables', 'skin')}</section>
      </div></div>
    </div>`;
    ui.querySelector('.portrait').getContext('2d').drawImage(portrait(d.id), 0, 0);
    if (y) ui.querySelector('.scroll').scrollTop = y;
  }

  /* ------------------------------------------ améliorations ------------------------------------------ */
  function upgrades(keepScroll) {
    screen = 'upgrades';
    const y = keepScroll ? ui.querySelector('.scroll')?.scrollTop : 0;
    ui.innerHTML = `
    <div class="page">
      ${header('UPGRADES')}
      <div class="scroll"><p class="hint">Améliorations permanentes, actives dans toutes les parties.</p><div class="grid">
      ${Object.entries(META).map(([id, m]) => {
        const l = save.meta[id] || 0;
        const cost = metaCost(id, l);
        return `<div class="panel up">
          ${img(m.icon, 'lg')}
          <div><b>${m.name}</b><small>${m.desc}</small>${PIPS(l, m.max)}</div>
          <button class="btn main" data-a="meta" data-v="${id}" ${l >= m.max || save.coins < cost ? 'disabled' : ''}>${l >= m.max ? 'MAX' : `${img('coin')} ${cost}`}</button>
        </div>`;
      }).join('')}
      </div></div>
    </div>`;
    if (y) ui.querySelector('.scroll').scrollTop = y;
  }

  /* ------------------------------------------ progression ------------------------------------------ */
  function stats() {
    screen = 'stats';
    const s = save.stats;
    const cells = [
      ['Parties', s.runs], ['Victoires', s.wins], ['Ennemis vaincus', s.kills], ['Boss vaincus', s.bosses], ['Record de survie', fmtTime(s.bestTime)], ['Meilleur niveau', s.bestLevel],
      ['Temps de jeu', fmtTime(s.time)], ['Pièces gagnées', s.coinsTotal], ['Évolutions', s.evolutions], ['Collection', `${save.owned.length}/${ROSTER.length}`],
    ];
    ui.innerHTML = `
    <div class="page">
      ${header('PROGRESSION')}
      <div class="scroll">
        <div class="stats">${cells.map(([k, v]) => `<div class="panel"><small>${k}</small><b>${v}</b></div>`).join('')}</div>
        <h3>Arènes</h3>
        <div class="arenas">${ARENAS.map((a, i) => `<div class="panel" style="--c:${a.accent}"><b>${i + 1}. ${a.name}</b><small>${save.unlocked.includes(a.id) ? 'Débloquée' : '🔒 Verrouillée'}</small></div>`).join('')}</div>
        <h3>Historique</h3>
        <div class="history">${save.history.length ? save.history.map((h) => `<div class="panel ${h.win ? 'win' : ''}"><b>${h.win ? 'VICTOIRE' : 'DÉFAITE'}</b><span>${h.hero} · ${h.arena}</span><span>${fmtTime(h.time)} · Niv. ${h.level} · ${h.kills} KO</span><span>+${h.coins} pièces · ${h.date}</span></div>`).join('') : '<p class="hint">Aucune partie pour le moment. Lance-toi !</p>'}</div>
      </div>
    </div>`;
  }

  /* ------------------------------------------ paramètres ------------------------------------------ */
  function settings() {
    screen = 'settings';
    const s = save.settings;
    const range = (k, label) => `<label class="panel"><span>${label}</span><input type="range" min="0" max="1" step="0.05" value="${s[k]}" data-set="${k}"></label>`;
    const toggle = (k, label) => `<button class="panel toggle" data-a="toggle" data-v="${k}"><span>${label}</span><b class="${s[k] ? 'on' : ''}">${s[k] ? 'OUI' : 'NON'}</b></button>`;
    ui.innerHTML = `
    <div class="page">
      ${header('SETTINGS')}
      <div class="scroll"><div class="settings">
        ${range('music', 'Musique')}
        ${range('sfx', 'Effets sonores')}
        ${toggle('shake', 'Tremblement d’écran')}
        ${toggle('numbers', 'Chiffres de dégâts')}
        <button class="panel toggle" data-a="fullscreen"><span>Plein écran</span><b>⛶</b></button>
        <div class="panel help"><b>Contrôles</b><small>ZQSD / WASD ou flèches pour bouger · Échap ou P pour la pause · Sur mobile, glisse le doigt n’importe où : un joystick apparaît. Les attaques sont automatiques.</small></div>
        <button class="btn danger" data-a="reset">Effacer la progression</button>
      </div></div>
    </div>`;
  }

  /* ------------------------------------------ partie ------------------------------------------ */
  function start() {
    unlockAudio();
    game?.destroy();
    closeOverlay();
    screen = 'game';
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
          <div class="right"><div class="counts"><span>☠ <b class="kills">0</b></span><span>${img('coin')}<b class="coins">0</b></span></div><button class="pause" data-a="pause" aria-label="Pause">❚❚</button></div>
        </div>
        <div class="bossbar" hidden><b></b><div><em></em></div></div>
      </div>
      <div class="banner"></div>
      <div class="hud-bottom"><div class="slots weapons"></div><div class="slots passives"></div></div>
    </div>`;
    const el = (s) => ui.querySelector(s);
    const refs = { xp: el('.xp em'), hp: el('.hp em'), hpText: el('.hp span'), lvl: el('.lvl b'), timer: el('.timer'), kills: el('.kills'), coins: el('.coins'), boss: el('.bossbar'), bossName: el('.bossbar b'), bossFill: el('.bossbar em'), wp: el('.weapons'), ps: el('.passives'), banner: el('.banner'), hurt: el('.vign-hurt') };
    const pc = portrait(save.selected);
    el('.face canvas').getContext('2d').drawImage(pc, 128, 78, 176, 176, 0, 0, 64, 64);
    let slotsKey = '';

    game = new Game(cv, { charId: save.selected, arenaId: save.arena }, {
      hud(g) {
        refs.xp.style.width = `${(g.xp / g.need) * 100}%`;
        refs.hp.style.width = `${(Math.max(0, g.player.hp) / g.player.stats.maxHp) * 100}%`;
        refs.hpText.textContent = `${Math.ceil(Math.max(0, g.player.hp))} / ${g.player.stats.maxHp}`;
        refs.lvl.textContent = g.level;
        refs.timer.textContent = fmtTime(g.time);
        refs.kills.textContent = g.kills;
        refs.coins.textContent = g.coins;
        const b = g.bosses[g.bosses.length - 1];
        refs.boss.hidden = !b;
        if (b) {
          refs.bossName.textContent = b.name;
          refs.bossFill.style.width = `${(Math.max(0, b.hp) / b.maxHp) * 100}%`;
        }
        const key = g.weapons.map((w) => w.id + w.lvl + w.evo).join() + JSON.stringify(g.passives);
        if (key !== slotsKey) {
          slotsKey = key;
          const slot = (id, n, evo) => `<div class="slot ${evo ? 'evo' : ''}">${id ? img(id) + (evo ? '<u>ÉVO</u>' : `<u>${n}</u>`) : ''}</div>`;
          refs.wp.innerHTML = Array.from({ length: 6 }, (_, i) => slot(g.weapons[i]?.id, g.weapons[i]?.lvl, g.weapons[i]?.evo)).join('');
          const p = Object.entries(g.passives);
          refs.ps.innerHTML = Array.from({ length: 6 }, (_, i) => slot(p[i]?.[0], p[i]?.[1])).join('');
        }
      },
      banner(title, sub, danger) {
        refs.banner.innerHTML = `<div class="${danger ? 'danger' : ''}"><b>${title}</b><small>${sub || ''}</small></div>`;
      },
      hurt() {
        refs.hurt.classList.remove('on');
        void refs.hurt.offsetWidth;
        refs.hurt.classList.add('on');
      },
      levelUp(choices) {
        endJoy();
        levelUpScreen(choices);
      },
      chest(results, coins) {
        endJoy();
        chestScreen(results, coins);
      },
      togglePause() {
        if (overlayKind === 'pause') resume();
        else pause();
      },
      pause,
      end: results,
    });
    bindJoystick(el('.joy-zone'), el('.joy'));
  }

  function bindJoystick(zone, pad) {
    const knob = pad.firstElementChild;
    zone.addEventListener('pointerdown', (e) => {
      if (joy || game.paused) return;
      joy = { id: e.pointerId, x: e.clientX, y: e.clientY, pad, knob };
      zone.setPointerCapture(e.pointerId);
      const r = root.getBoundingClientRect();
      pad.style.left = `${e.clientX - r.left}px`;
      pad.style.top = `${e.clientY - r.top}px`;
      pad.hidden = false;
      knob.style.transform = '';
    });
    zone.addEventListener('pointermove', (e) => {
      if (!joy || e.pointerId !== joy.id) return;
      const dx = e.clientX - joy.x, dy = e.clientY - joy.y;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(d, 56) / d;
      knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      const power = d < 8 ? 0 : Math.min(1, d / 40);
      game.input.x = (dx / d) * power;
      game.input.y = (dy / d) * power;
    });
    const up = (e) => joy && e.pointerId === joy.id && endJoy();
    zone.addEventListener('pointerup', up);
    zone.addEventListener('pointercancel', up);
  }
  function endJoy() {
    if (joy) joy.pad.hidden = true;
    joy = null;
    if (game) game.input.x = game.input.y = 0;
  }

  function openOverlay(kind, html) {
    overlayKind = kind;
    overlay.innerHTML = `<div class="modal ${kind}">${html}</div>`;
    overlay.classList.add('show');
  }
  function closeOverlay() {
    overlayKind = '';
    overlay.classList.remove('show');
    overlay.innerHTML = '';
  }
  function resume() {
    closeOverlay();
    game?.resume();
  }

  function choiceInfo(c) {
    if (c.kind === 'weapon') {
      const w = WEAPONS[c.id];
      return { icon: c.id, name: w.name, tag: c.lvl === 1 ? 'NOUVELLE ARME' : `NIVEAU ${c.lvl}`, desc: c.lvl === 1 ? w.desc : 'Dégâts et recharge améliorés' + (c.lvl === 3 || c.lvl === 5 ? ', puissance accrue' : ''), hint: `Évolue avec ${PASSIVES[w.req].name}`, hintIcon: w.req, lvl: c.lvl };
    }
    if (c.kind === 'passive') {
      const p = PASSIVES[c.id];
      const syn = Object.entries(WEAPONS).find(([id, w]) => w.req === c.id && game.weapons.some((x) => x.id === id));
      return { icon: c.id, name: p.name, tag: c.lvl === 1 ? 'NOUVEAU' : `NIVEAU ${c.lvl}`, desc: p.desc, hint: syn ? `Synergie : ${syn[1].name}` : '', hintIcon: syn?.[0], lvl: c.lvl };
    }
    if (c.kind === 'evo') {
      const w = WEAPONS[c.id];
      return { icon: c.id, name: w.evo, tag: 'ÉVOLUTION', desc: w.evoDesc, hint: `${w.name} + ${PASSIVES[w.req].name}`, hintIcon: w.req, evo: true };
    }
    if (c.kind === 'heal') return { icon: 'potion', name: 'Potion', tag: 'SOIN', desc: 'Rend 35 % des PV' };
    return { icon: 'coin', name: 'Bourse', tag: 'BUTIN', desc: '+25 pièces' };
  }
  const choiceCard = (c, i, clickable) => {
    const n = choiceInfo(c);
    return `<button class="choice ${n.evo ? 'evo' : ''}" ${clickable ? `data-a="choose" data-v="${i}"` : 'disabled'} style="--d:${i * 0.08}s">
      ${img(n.icon, 'lg')}
      <div><em>${n.tag}</em><b>${n.name}</b><small>${n.desc}</small>${n.hint ? `<span>${img(n.hintIcon)} ${n.hint}</span>` : ''}${n.lvl ? PIPS(n.lvl, MAX_LVL) : ''}</div>
    </button>`;
  };

  function levelUpScreen(choices) {
    pending = choices;
    openOverlay('levelup', `<h2>NIVEAU ${game.level - game.pendingLevels} !</h2><p>Choisis une amélioration</p><div class="choices">${choices.map((c, i) => choiceCard(c, i, true)).join('')}</div>`);
    // évite un choix accidentel pendant qu'on se déplace
    const m = overlay.firstElementChild;
    m.classList.add('lock');
    setTimeout(() => m.classList.remove('lock'), 350);
  }
  function chestScreen(results, coins) {
    play('evolve', 0.6);
    openOverlay('chest', `<h2>COFFRE !</h2>${img('chest', 'xl')}<div class="choices">${results.map((c, i) => choiceCard(c, i, false)).join('')}</div><p>+${coins} pièces</p><button class="btn main" data-a="resume">CONTINUER</button>`);
  }

  function pause() {
    if (!game || game.paused || game.over) return;
    game.paused = true;
    endJoy();
    const list = [
      ...game.weapons.map((w) => `<li>${img(w.id)}<span>${w.evo ? WEAPONS[w.id].evo : WEAPONS[w.id].name}</span><b>${w.evo ? 'ÉVO' : 'Niv. ' + w.lvl}</b></li>`),
      ...Object.entries(game.passives).map(([id, l]) => `<li>${img(id)}<span>${PASSIVES[id].name}</span><b>Niv. ${l}</b></li>`),
    ].join('');
    const recipes = game.weapons.filter((w) => !w.evo).map((w) => `<li>${img(w.id)}<span>Niv. ${MAX_LVL} + ${PASSIVES[WEAPONS[w.id].req].name}</span><b>→ ${WEAPONS[w.id].evo}</b></li>`).join('');
    openOverlay('pause', `<h2>PAUSE</h2><ul>${list}</ul>${recipes ? `<h5>Évolutions possibles</h5><ul class="recipes">${recipes}</ul>` : ''}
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
    save.history = [{ win: r.win, time: r.time, level: r.level, kills: r.kills, coins: r.coins, hero: hero.name, arena: ARENAS[ai].name, date: new Date().toLocaleDateString('fr-FR') }, ...save.history].slice(0, 15);
    let unlocked = '';
    const next = ARENAS[ai + 1];
    if (r.unlock && next && !save.unlocked.includes(next.id)) {
      save.unlocked.push(next.id);
      unlocked = next.name;
    }
    persist();
    openOverlay('results ' + (r.win ? 'victory' : 'defeat'), `
      <h2>${r.win ? 'VICTOIRE' : 'DÉFAITE'}</h2>
      <p>${r.win ? `${ARENAS[ai].bossName} est tombé.` : 'La horde t’a submergé… reviens plus fort.'}</p>
      ${sprite(hero.id, 'res', r.win ? 'attack' : 'idle')}
      <div class="summary"><div><small>Survie</small><b>${fmtTime(r.time)}</b></div><div><small>Ennemis</small><b>${r.kills}</b></div><div><small>Niveau</small><b>${r.level}</b></div><div><small>Boss</small><b>${r.bosses}</b></div></div>
      <div class="reward">Récompense ${coinTag('+' + r.coins)}</div>
      ${unlocked ? `<div class="unlock">🔓 Nouvelle arène : <b>${unlocked}</b></div>` : ''}
      <div class="actions"><button class="btn main" data-a="play">REJOUER</button><button class="btn" data-a="quit">Menu principal</button></div>`);
    // anime l'aperçu dans la fenêtre de résultats
    const el = overlay.querySelector('canvas');
    el.getContext('2d').drawImage(heroSheet(hero.id), 0, r.win ? 0 : HERO_CELL.h * HERO_ROWS.death[0], HERO_CELL.w, HERO_CELL.h, 0, 0, el.width, el.height);
    setMood('menu');
  }

  function quit() {
    game?.destroy();
    game = null;
    closeOverlay();
    cv.hidden = true;
    bg.hidden = false;
    menu();
  }

  /* ------------------------------------------ actions ------------------------------------------ */
  const actions = {
    skip: endIntro,
    menu,
    play: () => save.unlocked.includes(save.arena) && start(),
    collection: () => {
      detail = { id: save.selected, anim: 'idle', dir: 'down' };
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
      ui.querySelector('.scroll').scrollTo({ top: 0, behavior: 'smooth' });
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
      play('evolve');
      collection(true);
    },
    meta: (v) => {
      const l = save.meta[v] || 0;
      const cost = metaCost(v, l);
      if (l >= META[v].max || save.coins < cost) return;
      save.coins -= cost;
      save.meta[v] = l + 1;
      persist();
      play('levelup');
      upgrades(true);
    },
    toggle: (v) => {
      save.settings[v] = !save.settings[v];
      persist();
      settings();
    },
    fullscreen: () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(() => {});
    },
    reset: () => openOverlay('confirm', `<h2>Effacer ?</h2><p>Pièces, déblocages et statistiques seront perdus.</p><div class="actions"><button class="btn danger" data-a="doReset">Oui, effacer</button><button class="btn" data-a="closeOverlay">Annuler</button></div>`),
    doReset: () => {
      resetSave();
      closeOverlay();
      menu();
    },
    closeOverlay,
    pause,
    resume,
    choose: (v) => {
      if (overlayKind !== 'levelup' || overlay.firstElementChild.classList.contains('lock')) return;
      const c = pending[Number(v)];
      if (!c) return;
      closeOverlay();
      game.apply(c);
      game.resume();
      play('click');
    },
    abandon: () => {
      closeOverlay();
      game.finish(false);
    },
    quit,
  };

  const onClick = (e) => {
    unlockAudio();
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    if (el.dataset.a !== 'choose') play('click');
    actions[el.dataset.a]?.(el.dataset.v);
  };
  const onInput = (e) => {
    const k = e.target.dataset.set;
    if (!k) return;
    save.settings[k] = Number(e.target.value);
    persist();
    setMusicVolume();
    if (k === 'sfx') play('coin');
  };
  const onKey = (e) => {
    unlockAudio();
    if (screen === 'intro') return endIntro();
    if (overlayKind === 'levelup' && /^(Digit|Numpad)[1-3]$/.test(e.code)) actions.choose(Number(e.code.slice(-1)) - 1);
  };
  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  window.addEventListener('keydown', onKey);

  if (save.seenIntro) menu();
  else intro();

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(introTimer);
    game?.destroy();
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    window.removeEventListener('keydown', onKey);
    root.innerHTML = '';
  };
}
