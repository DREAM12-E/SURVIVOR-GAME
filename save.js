import { ROSTER, ARENAS } from './data.js';

const KEY = 'survivor-bvl42-v1';
const fresh = () => ({
  coins: 0,
  owned: ROSTER.filter((r) => r.price === 0).map((r) => r.id),
  selected: 'bvl42',
  arena: 'urban',
  unlocked: ['urban'],
  meta: {},
  stats: { runs: 0, wins: 0, kills: 0, bosses: 0, time: 0, bestTime: 0, bestLevel: 0, coinsTotal: 0, evolutions: 0 },
  history: [],
  settings: { music: 0.5, sfx: 0.7, shake: true, numbers: true },
  seenIntro: false,
});

export let save = load();

function load() {
  const base = fresh();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw) return base;
    return {
      ...base,
      ...raw,
      stats: { ...base.stats, ...raw.stats },
      settings: { ...base.settings, ...raw.settings },
      owned: [...new Set([...base.owned, ...(raw.owned || [])])],
      unlocked: (raw.unlocked || base.unlocked).filter((id) => ARENAS.some((a) => a.id === id)),
    };
  } catch {
    return base;
  }
}

export function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* stockage indisponible */
  }
}

export function resetSave() {
  const settings = save.settings;
  save = { ...fresh(), settings, seenIntro: true };
  persist();
}
