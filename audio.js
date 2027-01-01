import { SFX, RATE } from './sfx.js';
import { save } from './save.js';

let ctx = null;
let musicGain = null;
const buffers = {};
const last = {};
let timer = null;
let mood = 'menu';
let step = 0;
let nextTime = 0;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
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
    // version fichier (dossier sounds/) quand elle est disponible
    if (window.__ASSET_DIR__ && location.protocol !== 'file:') {
      fetch(`${window.__ASSET_DIR__}sounds/${name}.wav`)
        .then((r) => r.arrayBuffer())
        .then((a) => ctx.decodeAudioData(a))
        .then((b) => (buffers[name] = b))
        .catch(() => {});
    }
  }
  nextTime = ctx.currentTime + 0.1;
  timer ??= setInterval(schedule, 60);
}

export function play(name, vol = 1) {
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

export function setMusicVolume() {
  if (musicGain) musicGain.gain.value = save.settings.music * 0.22;
}
export const setMood = (m) => (mood = m);

/* Musique générative : boucle synthwave en mineur */
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const CHORDS = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]];

function tone(freq, time, dur, type, vol, cut) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = cut;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(vol, time + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  o.connect(f).connect(g).connect(musicGain);
  o.start(time);
  o.stop(time + dur + 0.05);
}

function drum(time, kind) {
  if (kind === 'kick') {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(150, time);
    o.frequency.exponentialRampToValueAtTime(40, time + 0.14);
    g.gain.setValueAtTime(0.9, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    o.connect(g).connect(musicGain);
    o.start(time);
    o.stop(time + 0.2);
  } else {
    tone(kind === 'snare' ? 190 : 6000, time, kind === 'snare' ? 0.12 : 0.03, kind === 'snare' ? 'sawtooth' : 'square', kind === 'snare' ? 0.25 : 0.05, 9000);
  }
}

function schedule() {
  if (!ctx || ctx.state !== 'running') return;
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  const bpm = mood === 'boss' ? 138 : mood === 'game' ? 116 : 84;
  const s16 = 60 / bpm / 4;
  while (nextTime < ctx.currentTime + 0.25) {
    const bar = Math.floor(step / 16) % 4;
    const i = step % 16;
    const ch = CHORDS[bar];
    if (i === 0) for (const n of ch.slice(1)) tone(midi(n), nextTime, s16 * 15, 'triangle', 0.16, 1800);
    if (i % (mood === 'menu' ? 8 : 2) === 0) tone(midi(ch[0] - (mood === 'boss' && i % 4 === 2 ? -12 : 0)), nextTime, s16 * 1.8, 'sawtooth', 0.28, 500);
    const arp = [1, 2, 3, 2, 1, 3, 2, 3];
    if (i % 2 === 0) tone(midi(ch[arp[(i / 2) % 8]] + 12), nextTime, s16 * 1.5, 'square', mood === 'menu' ? 0.06 : 0.08, 2600);
    if (mood !== 'menu') {
      if (i % 4 === 0) drum(nextTime, 'kick');
      if (i % 8 === 4) drum(nextTime, 'snare');
      if (i % 2 === 1 || mood === 'boss') drum(nextTime, 'hat');
    }
    nextTime += s16;
    step++;
  }
}
