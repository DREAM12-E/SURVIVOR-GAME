// Effets sonores synthétisés (échantillons purs, réutilisés pour générer sounds/*.wav).
export const RATE = 22050;

function synth(dur, fn) {
  const n = Math.floor(RATE * dur);
  const out = new Float32Array(n);
  let phase = 0;
  let seed = 7;
  let lp = 0;
  const noise = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  const osc = (freq, type = 'sine') => {
    phase += freq / RATE;
    const p = phase % 1;
    if (type === 'square') return p < 0.5 ? 0.6 : -0.6;
    if (type === 'saw') return p * 2 - 1;
    if (type === 'tri') return Math.abs(p * 4 - 2) - 1;
    return Math.sin(p * Math.PI * 2);
  };
  const low = (v, k) => (lp += (v - lp) * k);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    out[i] = fn(t, t / dur, osc, noise, low) * Math.min(1, i / 60);
  }
  return out;
}

const notes = (list, step, type) => (t, u, osc) => osc(list[Math.min(list.length - 1, Math.floor(t / step))], type) * (1 - u) * 0.5;

export const SFX = {
  slash: () => synth(0.18, (t, u, o, n, low) => low(n(), 0.5 - u * 0.4) * Math.sin(u * Math.PI) * 0.7),
  shoot: () => synth(0.1, (t, u, o) => o(900 - u * 600, 'square') * (1 - u) * 0.25),
  zap: () => synth(0.22, (t, u, o, n) => (n() * 0.5 + o(1400 - u * 1200, 'saw') * 0.5) * (1 - u) ** 2 * 0.6),
  boom: () => synth(0.45, (t, u, o, n, low) => (low(n(), 0.12) * 1.6 + o(90 - u * 60) * 0.7) * (1 - u) ** 2),
  laser: () => synth(0.3, (t, u, o) => o(300 + Math.sin(t * 90) * 80 + u * 500, 'saw') * (1 - u) * 0.3),
  wave: () => synth(0.4, (t, u, o) => o(220 - u * 150, 'tri') * (1 - u) * 0.8),
  hit: () => synth(0.06, (t, u, o, n) => (o(240 - u * 140, 'tri') + n() * 0.3) * (1 - u) * 0.35),
  hurt: () => synth(0.25, (t, u, o, n) => (o(180 - u * 100, 'square') * 0.6 + n() * 0.2) * (1 - u) * 0.6),
  gem: () => synth(0.09, (t, u, o) => o(t < 0.035 ? 1100 : 1650) * (1 - u) * 0.3),
  coin: () => synth(0.18, notes([990, 1320], 0.06, 'square')),
  levelup: () => synth(0.55, notes([523, 659, 784, 1046, 1318], 0.09, 'tri')),
  evolve: () => synth(1.0, notes([392, 523, 659, 784, 1046, 1318, 1568], 0.11, 'square')),
  boss: () => synth(1.2, (t, u, o, n, low) => (o(70 + Math.sin(t * 22) * 10, 'saw') * 0.6 + low(n(), 0.05)) * Math.sin(u * Math.PI)),
  win: () => synth(1.4, notes([523, 523, 523, 698, 659, 784, 1046, 1046, 1046], 0.13, 'square')),
  lose: () => synth(1.2, notes([392, 370, 330, 262, 196, 196], 0.18, 'tri')),
  click: () => synth(0.05, (t, u, o) => o(700, 'tri') * (1 - u) * 0.4),
};
