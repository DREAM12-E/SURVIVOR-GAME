// Décors, objets à ramasser et icônes — tout est peint en code puis mis en cache.
import { TAU, INK, makeCanvas, poly, paint, ellipse, rrect, line, lock, radial, linear, seeded, outlined } from '../util.js';

export const TILE = 1024;

/* ---------------- SOL (tuile 1024px raccordable) ---------------- */
export function buildGround(theme) {
  const c = makeCanvas(TILE, TILE);
  const x = c.getContext('2d');
  const r = seeded(theme.length * 977 + theme.charCodeAt(0));
  const R = (a, b) => a + r() * (b - a);
  // dessine un élément en le répétant sur les bords pour un raccord parfait
  const wrap = (px, py, m, fn) => {
    for (const ox of [-TILE, 0, TILE])
      for (const oy of [-TILE, 0, TILE])
        if (px + ox > -m && px + ox < TILE + m && py + oy > -m && py + oy < TILE + m) fn(px + ox, py + oy);
  };
  const blotches = (n, colors, min, max) => {
    for (let i = 0; i < n; i++) {
      const px = R(0, TILE), py = R(0, TILE), s = R(min, max), col = colors[Math.floor(r() * colors.length)];
      wrap(px, py, s, (a, b) => {
        x.fillStyle = radial(x, a, b, s, [0, col, 1, col.replace(/[\d.]+\)$/, '0)')]);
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
  const cracks = (n, color, w, glow) => {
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
        if (glow) {
          x.shadowColor = glow;
          x.shadowBlur = 12;
        }
        line(x, pts, color, w);
        line(x, [pts[6], pts[7], pts[6] + 18, pts[7] - 12, pts[6] + 24, pts[7] - 30], color, w * 0.6);
        x.restore();
      });
    }
  };
  // dalles : grille décalée de cellules
  const slabs = (size, colors, gap, edge, jitter = 0) => {
    const n = TILE / size;
    for (let j = 0; j < n; j++) {
      const off = (j % 2) * size * 0.5;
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

  if (theme === 'urban') {
    fill('#24232e');
    slabs(256, ['#454352', '#413f4e', '#494757', '#3f3d4b'], 3, 'rgba(255,255,255,0.09)');
    blotches(40, ['rgba(20,18,28,0.35)', 'rgba(110,100,130,0.16)'], 40, 150);
    speckle(1400, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.22)'], 1, 3);
    cracks(16, 'rgba(14,12,20,0.75)', 2.4);
    // marquages au sol
    x.globalAlpha = 0.5;
    for (let i = 0; i < 6; i++) rrect(x, 500, i * 170 + 20, 20, 92, 4, '#e6b93e', 0);
    for (let i = 0; i < 6; i++) rrect(x, 70 + i * 40, 750, 22, 120, 3, '#c9c6d6', 0);
    x.globalAlpha = 1;
    for (const [a, b] of [[250, 260], [800, 620]]) {
      ellipse(x, a, b, 46, 46, '#2f2e3a', 5, 0, '#1a1922');
      for (let i = -2; i <= 2; i++) line(x, [a - 30 + Math.abs(i) * 5, b + i * 13, a + 30 - Math.abs(i) * 5, b + i * 13], '#191820', 5);
    }
  } else if (theme === 'dark') {
    fill('#221c22');
    blotches(130, ['rgba(70,54,56,0.5)', 'rgba(8,6,10,0.5)', 'rgba(90,60,50,0.22)'], 40, 160);
    speckle(2200, ['rgba(255,235,220,0.07)', 'rgba(0,0,0,0.3)'], 1, 3.5);
    speckle(90, ['#453b42', '#514449', '#362e35'], 5, 11);
    cracks(34, 'rgba(6,4,7,0.9)', 3.5);
    cracks(6, 'rgba(255,92,40,0.55)', 2, '#ff5a1e');
    for (let i = 0; i < 12; i++) {
      const a = R(0, TILE), b = R(0, TILE), ang = R(0, TAU);
      wrap(a, b, 40, (px, py) => {
        x.save();
        x.translate(px, py);
        x.rotate(ang);
        line(x, [-12, 0, 12, 0], '#a99c8c', 5);
        for (const e of [-13, 13]) ellipse(x, e, 0, 4.5, 4, '#a99c8c', 1.5);
        x.restore();
      });
    }
  } else if (theme === 'violet') {
    fill('#1a0d30');
    slabs(128, ['#36205c', '#3b2364', '#311d54', '#402769'], 3, 'rgba(210,160,255,0.13)', 9);
    blotches(45, ['rgba(170,80,255,0.16)', 'rgba(10,0,25,0.45)'], 60, 170);
    speckle(900, ['rgba(220,180,255,0.1)', 'rgba(0,0,0,0.25)'], 1, 3);
    cracks(12, 'rgba(12,4,24,0.8)', 3);
    for (const [a, b, s] of [[270, 300, 130], [780, 760, 100]]) {
      x.save();
      x.translate(a, b);
      x.strokeStyle = 'rgba(190,110,255,0.55)';
      x.shadowColor = '#b35cff';
      x.shadowBlur = 16;
      x.lineWidth = 4;
      for (const k of [1, 0.78]) {
        x.beginPath();
        x.arc(0, 0, s * k, 0, TAU);
        x.stroke();
      }
      x.beginPath();
      for (let i = 0; i <= 5; i++) {
        const an = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        x[i ? 'lineTo' : 'moveTo'](Math.cos(an) * s * 0.78, Math.sin(an) * s * 0.78);
      }
      x.stroke();
      for (let i = 0; i < 14; i++) {
        x.rotate(TAU / 14);
        line(x, [s * 0.83, -4, s * 0.94, 0, s * 0.85, 5], 'rgba(220,170,255,0.6)', 3);
      }
      x.restore();
    }
  } else if (theme === 'future') {
    fill('#0b1122');
    slabs(256, ['#1c2947', '#1f2d4e', '#1a2541'], 3, 'rgba(140,200,255,0.18)');
    for (let i = 0; i < 16; i++) {
      const a = (i % 4) * 256 + 128, b = Math.floor(i / 4) * 256 + 128;
      const a2 = a + (Math.floor(i / 4) % 2) * 128;
      wrap(a2, b, 140, (px, py) => {
        rrect(x, px - 92, py - 92, 184, 184, 14, null, 3, 'rgba(8,12,26,0.6)');
        for (const dx of [-106, 106]) for (const dy of [-106, 106]) ellipse(x, px + dx, py + dy, 5, 5, '#40557f', 2, 0, '#0b1122');
      });
    }
    x.save();
    x.shadowColor = '#27e9ff';
    x.shadowBlur = 16;
    for (const b of [256, 768]) line(x, [-10, b, TILE + 10, b], 'rgba(60,225,255,0.65)', 3);
    for (const a of [384]) line(x, [a, -10, a, TILE + 10], 'rgba(255,70,210,0.4)', 3);
    x.restore();
    speckle(500, ['rgba(160,220,255,0.12)', 'rgba(0,0,0,0.25)'], 1, 2.5);
  } else {
    fill('#33522f');
    blotches(150, ['rgba(86,130,58,0.55)', 'rgba(22,48,30,0.55)', 'rgba(140,150,60,0.25)'], 40, 140);
    blotches(14, ['rgba(124,92,56,0.75)'], 60, 130);
    for (let i = 0; i < 850; i++) {
      const a = R(0, TILE), b = R(0, TILE), col = r() > 0.5 ? '#5f8c3e' : '#26452a', h = R(6, 13);
      wrap(a, b, 20, (px, py) => line(x, [px - 5, py - h * 0.6, px, py, px + 1, py - h, px, py, px + 6, py - h * 0.7], col, 2.2));
    }
    for (let i = 0; i < 70; i++) {
      const a = R(0, TILE), b = R(0, TILE), col = ['#fff3c9', '#ff8fb1', '#ffd23f', '#b9d8ff'][Math.floor(r() * 4)];
      wrap(a, b, 12, (px, py) => {
        for (let k = 0; k < 5; k++) ellipse(x, px + Math.cos((k * TAU) / 5) * 4, py + Math.sin((k * TAU) / 5) * 4, 3, 3, col, 0);
        ellipse(x, px, py, 2.4, 2.4, '#d97f1a', 0);
      });
    }
    speckle(60, ['#77806f', '#8f9583', '#5c6358'], 4, 10);
  }
  return c;
}

/* ---------------- DÉCORS (origine au sol) ---------------- */
const PROPS = {
  // urbain
  barrel(x) {
    rrect(x, -20, -52, 40, 52, 8, linear(x, -20, 0, 20, 0, [0, '#e2533f', 1, '#86202a']), 3);
    ellipse(x, 0, -51, 20, 7, '#b93a36', 3);
    for (const y of [-36, -14]) line(x, [-19, y, 19, y], '#3d1018', 4);
    line(x, [-9, -30, -4, -20, 2, -28, 8, -19], '#fff', 2.5);
  },
  crates(x) {
    for (const [a, b, s] of [[-40, -40, 40], [2, -34, 34], [-22, -74, 34]]) {
      rrect(x, a, b, s, s, 4, linear(x, a, b, a + s, b + s, [0, '#b98247', 1, '#6f4425']), 3);
      rrect(x, a + 5, b + 5, s - 10, s - 10, 2, null, 2.5, '#4c2d18');
      line(x, [a + 6, b + s - 6, a + s - 6, b + 6], '#4c2d18', 4);
    }
  },
  lamp(x) {
    x.fillStyle = radial(x, 18, -4, 75, [0, 'rgba(255,215,120,0.38)', 1, 'rgba(255,215,120,0)']);
    x.fillRect(-57, -79, 150, 150);
    line(x, [-6, 0, -6, -130, 18, -138], INK, 10);
    line(x, [-6, 0, -6, -130, 18, -138], '#69667a', 5);
    rrect(x, 8, -142, 24, 12, 5, '#ffe49a', 3);
    rrect(x, -14, -10, 16, 10, 3, '#504d60', 3);
  },
  barrier(x) {
    poly(x, [-50, 0, -40, -34, 40, -34, 50, 0]);
    paint(x, '#b4b1bd', 3);
    for (let i = -2; i < 3; i++) {
      poly(x, [i * 16 - 2, -34, i * 16 + 8, -34, i * 16 - 2, -18, i * 16 - 12, -18]);
      paint(x, '#e8a92c', 0);
    }
    line(x, [8, -16, 14, -9, 10, -2], INK, 2);
  },
  // sombre
  deadtree(x) {
    const b = (a, c, d, e, w) => {
      line(x, [a, c, d, e], INK, w + 5);
      line(x, [a, c, d, e], '#3d2d34', w);
    };
    b(0, 0, -2, -60, 16); b(-2, -55, -30, -95, 9); b(-2, -55, 20, -110, 10); b(-22, -84, -46, -88, 4); b(12, -90, 40, -104, 5); b(20, -108, 12, -135, 4); b(-28, -92, -24, -118, 4);
  },
  tomb(x) {
    ellipse(x, 0, -2, 30, 8, '#30262c', 2);
    x.beginPath();
    x.roundRect(-20, -54, 40, 52, [20, 20, 2, 2]);
    paint(x, linear(x, -20, -50, 20, 0, [0, '#8b8590', 1, '#47424e']), 3);
    line(x, [0, -42, 0, -22], '#2a2630', 5);
    line(x, [-8, -35, 8, -35], '#2a2630', 5);
  },
  skulls(x) {
    for (const [a, b, s] of [[-18, -9, 11], [14, -8, 10], [-1, -22, 13]]) {
      ellipse(x, a, b, s, s * 0.9, '#d9cfbb', 2.5);
      ellipse(x, a - s * 0.38, b, s * 0.25, s * 0.3, INK, 0);
      ellipse(x, a + s * 0.38, b, s * 0.25, s * 0.3, INK, 0);
    }
  },
  rock(x) {
    poly(x, [-42, 0, -32, -30, -8, -50, 14, -38, 26, -46, 44, -12, 38, 0]);
    paint(x, linear(x, -30, -50, 30, 0, [0, '#766a70', 1, '#322b33']), 3);
    line(x, [-8, -48, 0, -24, -12, -6], '#28222a', 2.5);
    line(x, [16, -36, 22, -16], '#28222a', 2.5);
  },
  // violet
  crystals(x) {
    x.fillStyle = radial(x, 0, -20, 70, [0, 'rgba(180,90,255,0.45)', 1, 'rgba(180,90,255,0)']);
    x.fillRect(-70, -90, 140, 140);
    for (const [a, h, w, ang] of [[-20, 48, 13, -0.45], [22, 56, 14, 0.35], [0, 84, 19, 0.02]]) {
      x.save();
      x.translate(a, 0);
      x.rotate(ang);
      poly(x, [-w, -4, -w, -h * 0.7, 0, -h, w, -h * 0.7, w, -4, 0, 4]);
      paint(x, linear(x, -w, -h, w, 0, [0, '#f1d4ff', 0.4, '#a855f7', 1, '#4c1d95']), 3);
      line(x, [0, -h + 4, 0, 0], 'rgba(255,255,255,0.5)', 2);
      x.restore();
    }
  },
  obelisk(x) {
    poly(x, [-18, 0, -13, -92, 0, -110, 13, -92, 18, 0]);
    paint(x, linear(x, -18, 0, 18, 0, [0, '#5a4685', 1, '#231640']), 3);
    x.save();
    x.shadowColor = '#d58bff';
    x.shadowBlur = 10;
    line(x, [-5, -80, 5, -72, -4, -62, 5, -54], '#e3b0ff', 3);
    line(x, [0, -44, -6, -32, 6, -32, 0, -44, 0, -20], '#e3b0ff', 3);
    x.restore();
    rrect(x, -26, -10, 52, 12, 3, '#3a2a5e', 3);
  },
  brazier(x) {
    x.fillStyle = radial(x, 0, -45, 70, [0, 'rgba(80,190,255,0.4)', 1, 'rgba(80,190,255,0)']);
    x.fillRect(-70, -115, 140, 140);
    line(x, [-12, 0, 0, -24, 12, 0], INK, 8);
    poly(x, [-22, -38, 22, -38, 13, -20, -13, -20]);
    paint(x, '#6b5a8f', 3);
    for (const [a, h, col] of [[-9, 30, '#4f7bff'], [9, 34, '#4f7bff'], [0, 48, '#63d8ff'], [0, 26, '#eaffff']]) lock(x, a, -39, a * 0.4 + 3, -39 - h, 8, 6, col, 0);
  },
  pillar(x) {
    rrect(x, -24, -12, 48, 14, 3, '#55427c', 3);
    poly(x, [-17, -10, -17, -70, -8, -62, 0, -80, 8, -68, 17, -74, 17, -10]);
    paint(x, linear(x, -17, 0, 17, 0, [0, '#8d76ba', 1, '#3a2a5e']), 3);
    for (const a of [-6, 6]) line(x, [a, -58, a, -16], '#3a2a5e', 3);
  },
  // futur
  pylon(x) {
    x.fillStyle = radial(x, 0, -80, 60, [0, 'rgba(50,230,255,0.45)', 1, 'rgba(50,230,255,0)']);
    x.fillRect(-60, -140, 120, 120);
    poly(x, [-22, 0, -9, -68, 9, -68, 22, 0]);
    paint(x, linear(x, -20, 0, 20, 0, [0, '#8b9abf', 1, '#2c3552']), 3);
    ellipse(x, 0, -80, 13, 13, radial(x, -3, -84, 16, [0, '#fff', 0.5, '#3ee8ff', 1, '#0b6c99']), 3);
    ellipse(x, 0, -80, 23, 7, null, 2.5, -0.3, '#7ff3ff');
  },
  console(x) {
    rrect(x, -30, -40, 60, 40, 6, '#36426a', 3);
    poly(x, [-26, -40, -20, -66, 20, -66, 26, -40]);
    paint(x, '#1a2140', 3);
    line(x, [-14, -58, 6, -58], '#43f5c8', 3);
    line(x, [-16, -50, 14, -50], '#43d6f5', 3);
    for (let i = 0; i < 4; i++) ellipse(x, -18 + i * 12, -24, 3.4, 3.4, ['#ff4d8d', '#ffd23f', '#43f5c8', '#43d6f5'][i], 1.4);
  },
  container(x) {
    rrect(x, -55, -55, 110, 55, 5, linear(x, 0, -55, 0, 0, [0, '#c14a7a', 1, '#5d1f48']), 3);
    rrect(x, -55, -68, 110, 14, 4, '#d9638f', 3);
    for (let i = -3; i <= 3; i++) line(x, [i * 14, -48, i * 14, -7], '#471535', 4);
    rrect(x, -20, -38, 40, 18, 3, '#f4e8ff', 2);
    line(x, [-12, -29, 12, -29], '#2a2342', 4);
  },
  battery(x) {
    rrect(x, -15, -48, 30, 48, 8, '#55648c', 3);
    rrect(x, -9, -40, 18, 30, 4, '#0f1730', 2);
    x.save();
    x.shadowColor = '#52ff9d';
    x.shadowBlur = 8;
    for (let i = 0; i < 3; i++) rrect(x, -6, -36 + i * 9, 12, 6, 2, '#52ff9d', 0);
    x.restore();
    rrect(x, -7, -55, 14, 8, 2, '#c9d4f0', 2.5);
  },
  // nature
  tree(x) {
    rrect(x, -10, -52, 20, 54, 5, '#6b4327', 3);
    line(x, [-3, -40, -2, -10], '#4a2c18', 3);
    for (const [a, b, s, col] of [[-30, -66, 27, '#2c6b38'], [30, -68, 28, '#2c6b38'], [0, -95, 38, '#3a8743'], [-12, -68, 27, '#43964a'], [18, -82, 24, '#4ea550']]) ellipse(x, a, b, s, s * 0.9, col, 3);
    for (const [a, b] of [[-14, -108], [6, -114], [-30, -76], [24, -90]]) ellipse(x, a, b, 9, 5, '#79c763', 0, -0.4);
  },
  bush(x) {
    for (const [a, b, s] of [[-22, -14, 18], [22, -14, 18], [0, -24, 24]]) ellipse(x, a, b, s, s * 0.85, '#3c8a42', 3);
    for (const [a, b] of [[-18, -22], [4, -34], [20, -18], [-2, -14]]) ellipse(x, a, b, 5, 5, '#ff7ea8', 1.8);
  },
  boulder(x) {
    ellipse(x, 0, -24, 38, 26, linear(x, -20, -50, 20, 0, [0, '#a9ad9f', 1, '#555a50']), 3);
    x.beginPath();
    x.ellipse(-4, -40, 30, 13, -0.05, 0, TAU);
    paint(x, '#5f9a46', 2.5);
    line(x, [10, -26, 18, -14, 14, -6], '#3f443b', 2.5);
  },
  stump(x) {
    poly(x, [-30, 2, -19, -8, -20, -32, 20, -32, 19, -8, 32, 2]);
    paint(x, '#73492a', 3);
    ellipse(x, 0, -32, 20, 9, '#d4a66c', 3);
    ellipse(x, 0, -32, 11, 5, null, 1.8, 0, '#8a5c32');
  },
  mushrooms(x) {
    for (const [a, h, s] of [[-16, 16, 13], [16, 12, 11], [2, 28, 18]]) {
      rrect(x, a - s * 0.3, -h, s * 0.6, h, 3, '#f0e4c8', 2.5);
      x.beginPath();
      x.ellipse(a, -h, s, s * 0.75, 0, Math.PI, TAU);
      x.closePath();
      paint(x, '#e2574c', 2.5);
      ellipse(x, a - s * 0.3, -h - s * 0.35, 2.6, 2.2, '#fff5e0', 0);
    }
  },
};

export function buildProp(id) {
  const c = makeCanvas(300, 340);
  const x = c.getContext('2d');
  x.translate(150, 250);
  x.scale(1.5, 1.5);
  PROPS[id](x);
  return c; // ancre : (150, 250), échelle 1.5
}

/* ---------------- OBJETS & ICÔNES ---------------- */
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
  paint(x, '#fff', 0);
}

const ICONS = {
  gem1: (x) => gem(x, '#38bdf8', '#a8e6ff', 14),
  gem2: (x) => gem(x, '#34d399', '#b4fbdc', 18),
  gem3: (x) => gem(x, '#f43f8e', '#ffc2dd', 23),
  coin: (x) => {
    ellipse(x, 0, 0, 22, 22, linear(x, -20, -20, 20, 20, [0, '#fff0a0', 0.5, '#f6b91f', 1, '#b26b08']), 3.5);
    ellipse(x, 0, 0, 15, 15, null, 2, 0, '#a2620a');
    poly(x, [-9, 6, -10, -6, -4, -1, 0, -9, 4, -1, 10, -6, 9, 6]);
    paint(x, '#fff3b8', 2, '#9a5a05');
  },
  potion: (x) => {
    rrect(x, -6, -26, 12, 14, 3, '#d9c9ef', 3);
    ellipse(x, 0, 4, 19, 19, '#e9e1fb', 3.5);
    ellipse(x, 0, 7, 14, 13, '#ff3d68', 0);
    rrect(x, -8, -31, 16, 8, 3, '#a66a3a', 3);
    line(x, [-10, -2, -6, -8], '#fff', 3);
    line(x, [-5, 8, 5, 8], '#fff', 4);
    line(x, [0, 3, 0, 13], '#fff', 4);
  },
  magnetItem: (x) => ICONS.magnet(x),
  bombItem: (x) => ICONS.bomb(x),
  chest: (x) => {
    rrect(x, -27, -6, 54, 28, 5, linear(x, 0, -6, 0, 22, [0, '#a8602c', 1, '#5c2f12']), 3.5);
    x.beginPath();
    x.roundRect(-27, -25, 54, 21, [16, 16, 2, 2]);
    paint(x, '#c4762f', 3.5);
    for (const a of [-17, 17]) rrect(x, a - 4, -24, 8, 45, 2, '#f6c443', 2.5);
    rrect(x, -7, -10, 14, 15, 3, '#ffe27a', 2.5);
    ellipse(x, 0, -3, 2.6, 2.6, INK, 0);
  },
  /* armes */
  slash: (x) => {
    for (const [w, c] of [[1, INK], [0.78, '#c9b6ff'], [0.4, '#fff']]) {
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
    paint(x, linear(x, -7, 0, 7, 0, [0, '#fff', 0.5, '#bcd3ff', 1, '#6a7fc4']), 3);
    line(x, [0, -22, 0, 6], '#55e6ff', 2.5);
    rrect(x, -13, 8, 26, 7, 3, '#f1b73c', 3);
    rrect(x, -4, 15, 8, 12, 2, '#6d3b27', 3);
    ellipse(x, 0, 29, 4.5, 4.5, '#f1b73c', 2.5);
  },
  bolt: (x) => {
    x.rotate(-0.7);
    lock(x, 2, 0, -30, 0, 10, 0, '#7a4dff', 2.5);
    lock(x, 0, -6, -22, -12, 4, -3, '#54d8ff', 1.5);
    ellipse(x, 8, 0, 16, 14, radial(x, 11, -3, 19, [0, '#fff', 0.4, '#79e7ff', 1, '#4c5bff']), 3);
  },
  lightning: (x) => {
    poly(x, [4, -30, -17, 4, -2, 4, -9, 30, 19, -8, 4, -8, 14, -30]);
    paint(x, linear(x, 0, -30, 0, 30, [0, '#fffbd0', 1, '#ffb100']), 3.5);
  },
  bomb: (x) => {
    ellipse(x, -2, 5, 20, 20, radial(x, -9, -3, 30, [0, '#8d86a8', 0.5, '#3a3550', 1, '#15121f']), 3.5);
    rrect(x, 3, -21, 14, 10, 3, '#a7a0bd', 3);
    line(x, [11, -20, 16, -29, 24, -24], '#d9b97a', 3);
    poly(x, [24, -32, 26, -26, 31, -24, 26, -22, 24, -16, 22, -22, 17, -24, 22, -26]);
    paint(x, '#ffd23a', 1.5);
    line(x, [-14, 0, -9, -8], '#fff', 3);
  },
  orb: (x) => {
    ellipse(x, 0, 0, 22, 22, radial(x, -6, -6, 30, [0, '#fff', 0.35, '#ff7af0', 1, '#5b13a8']), 3.5);
    ellipse(x, 0, 0, 30, 10, null, 3, -0.45, '#ffd0fa');
  },
  laser: (x) => {
    x.rotate(-0.78);
    rrect(x, -2, -6, 36, 12, 6, '#ff3d71', 3);
    rrect(x, 0, -2.5, 32, 5, 2.5, '#ffe3ee', 0);
    rrect(x, -28, -11, 28, 22, 6, '#c8d0ea', 3);
    rrect(x, -22, 9, 11, 14, 3, '#4a5275', 3);
    ellipse(x, -14, 0, 6, 6, '#43e9ff', 2);
  },
  wave: (x) => {
    for (const [r, c] of [[28, '#3aa8ff'], [19, '#8fe3ff'], [10, '#ffffff']]) {
      ellipse(x, 0, 0, r, r, null, 8, 0, INK);
      ellipse(x, 0, 0, r, r, null, 4, 0, c);
    }
  },
  ricochet: (x) => {
    for (let i = 0; i < 6; i++) {
      x.rotate(TAU / 6);
      poly(x, [10, -10, 30, -8, 16, 5]);
      paint(x, '#b9ffd9', 2.5);
    }
    ellipse(x, 0, 0, 17, 17, '#17b978', 3.5);
    ellipse(x, 0, 0, 7, 7, '#eafff4', 2.5);
  },
  /* passifs */
  power: (x) => {
    rrect(x, -18, -10, 36, 28, 9, '#ff5a4d', 3.5);
    for (let i = 0; i < 4; i++) rrect(x, -19 + i * 9.6, -22, 9, 18, 4.5, '#ff7d5f', 3);
    rrect(x, -22, -2, 26, 11, 5.5, '#ff7d5f', 3);
    rrect(x, -13, 18, 26, 10, 3, '#ffd23f', 3);
  },
  haste: (x) => {
    ellipse(x, 0, 2, 23, 23, '#f4f0ff', 4);
    rrect(x, -5, -29, 10, 8, 2, '#f1b73c', 3);
    line(x, [0, 2, 0, -13], INK, 4);
    line(x, [0, 2, 11, 8], '#e5336a', 4);
    ellipse(x, 0, 2, 3, 3, INK, 0);
  },
  multi: (x) => {
    for (const [a, b, c] of [[-16, 8, '#54d8ff'], [16, 8, '#ff6df2'], [0, -13, '#ffd23f']]) {
      ellipse(x, a, b, 12, 12, c, 3.5);
      ellipse(x, a - 3, b - 4, 3.5, 3, '#fff', 0);
    }
  },
  area: (x) => {
    ellipse(x, 0, 0, 13, 13, radial(x, -3, -3, 16, [0, '#fff', 1, '#a855f7']), 3);
    for (let i = 0; i < 4; i++) {
      x.rotate(TAU / 4);
      poly(x, [19, -9, 30, 0, 19, 9]);
      paint(x, '#d7a6ff', 3);
    }
  },
  boots: (x) => {
    poly(x, [-12, -24, 6, -24, 7, -2, 24, 6, 25, 19, -13, 19]);
    paint(x, '#3aa8ff', 3.5);
    rrect(x, -15, 17, 42, 8, 4, '#f4f4f4', 3);
    for (const b of [-14, -5, 4]) line(x, [-28, b, -18, b], '#bdf0ff', 3.5);
    line(x, [-6, -12, 3, -12], '#fff', 3);
  },
  heart: (x) => {
    x.beginPath();
    x.moveTo(0, 24);
    x.bezierCurveTo(-38, -2, -20, -34, 0, -13);
    x.bezierCurveTo(20, -34, 38, -2, 0, 24);
    paint(x, linear(x, -20, -20, 20, 20, [0, '#ff8fab', 1, '#d11149']), 3.5);
    ellipse(x, -11, -10, 5, 4, '#fff', 0, -0.6);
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
    paint(x, '#ef3f56', 3.5);
    for (const a of [-23, 9]) rrect(x, a, -24, 14, 11, 1, '#e8ecf6', 3);
  },
  armor: (x) => {
    poly(x, [0, -27, 24, -18, 20, 10, 0, 27, -20, 10, -24, -18]);
    paint(x, linear(x, -24, -27, 24, 27, [0, '#dfe7ff', 1, '#5a6a9c']), 3.5);
    poly(x, [0, -16, 13, -10, 11, 7, 0, 16, -11, 7, -13, -10]);
    paint(x, '#3552a8', 2.5);
    line(x, [0, -10, 0, 9], '#ffd23f', 4);
  },
  lens: (x) => {
    line(x, [8, 9, 24, 25], INK, 13);
    line(x, [8, 9, 24, 25], '#9a6a3a', 7);
    ellipse(x, -5, -5, 20, 20, radial(x, -11, -11, 27, [0, '#fff', 0.5, '#7fe9ff', 1, '#2776b8']), 5);
    ellipse(x, -5, -5, 20, 20, null, 2, 0, '#f1c65a');
  },
};

export function buildIcon(id) {
  const c = makeCanvas(80, 80);
  const x = c.getContext('2d');
  x.translate(40, 40);
  ICONS[id](x);
  return id.startsWith('gem') ? c : outlined(c, 1.5);
}
export const ICON_IDS = Object.keys(ICONS);
export const PROP_IDS = Object.keys(PROPS);
