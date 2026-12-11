// Vixe, Faliu! · vitrine: o produto de cada melhoria em voxel fino (grade 40³), girando por cima do folheto de cordel
// com sombra de verdade no fundo do card. Um só WebGLRenderer desenha todos os cards visíveis.
const VIT = (() => {
  const R = 40;
  const hsh = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
  // ---------- modelador ----------
  function Grade() {
    const V = new Map();
    const k = (x, y, z) => x + ',' + y + ',' + z;
    const g = {
      V,
      set(x, y, z, c) { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (x < 0 || y < 0 || z < 0 || x >= R || y >= R || z >= R) return; if (c == null) V.delete(k(x, y, z)); else V.set(k(x, y, z), c); },
      get: (x, y, z) => V.get(k(Math.round(x), Math.round(y), Math.round(z))),
      tem: (x, y, z) => V.has(k(x, y, z)),
      cor: (c, x, y, z) => typeof c === 'function' ? c(x, y, z) : c,
      box(x0, y0, z0, x1, y1, z1, c) { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.set(x, y, z, g.cor(c, x, y, z)); },
      // sólido genérico: f(x,y,z) devolve cor ou null
      solido(f, x0 = 0, y0 = 0, z0 = 0, x1 = R - 1, y1 = R - 1, z1 = R - 1) { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = f(x, y, z); if (c) g.set(x, y, z, c); } },
      ell(cx, cy, cz, rx, ry, rz, c) { g.solido((x, y, z) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1 ? g.cor(c, x, y, z) : null, Math.floor(cx - rx), Math.floor(cy - ry), Math.floor(cz - rz), Math.ceil(cx + rx), Math.ceil(cy + ry), Math.ceil(cz + rz)); },
      // cilindro em pé com raio por altura
      cil(cx, cy, z0, z1, rf, c) { for (let z = z0; z <= z1; z++) { const r = typeof rf === 'function' ? rf(z) : rf; for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) { const d = Math.hypot(x - cx, y - cy); if (d <= r) g.set(x, y, z, typeof c === 'function' ? c(x, y, z, d) : c); } } },
      tira(cx, cy, cz, r) { g.ell(cx, cy, cz, r, r, r, null); for (let z = Math.floor(cz - r); z <= cz + r; z++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, y - cy, z - cz) <= r) g.set(x, y, z, null); },
      linha(a, b, esp, c) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2); for (let i = 0; i <= n; i++) { const t = i / n, p = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * t); for (let dz = 0; dz < esp; dz++) for (let dy = 0; dy < esp; dy++) for (let dx = 0; dx < esp; dx++) g.set(p[0] + dx - (esp - 1) / 2, p[1] + dy - (esp - 1) / 2, p[2] + dz - (esp - 1) / 2, typeof c === 'function' ? c(p[0], p[1], p[2], t) : c); } }
    };
    return g;
  }
  const mix = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const r = (A >> 16) + (((B >> 16) - (A >> 16)) * t), gg = ((A >> 8) & 255) + ((((B >> 8) & 255) - ((A >> 8) & 255)) * t), bb = (A & 255) + (((B & 255) - (A & 255)) * t); return '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(gg) << 8) + Math.round(bb)).toString(16).slice(1); };
  const ang = (x, y, cx = 20, cy = 20) => Math.atan2(y - cy, x - cx);
  // letras 3x5 para placas
  const FONTE = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', G: '011100101101011', L: '100100100100111', O: '010101101101010', R: '110101110101101', T: '111010010010010', P: '110101110100100', U: '101101101101111', I: '111010010010111', N: '101111111111101', S: '011100010001110', M: '101111111101101', V: '101101101101010', ' ': '000000000000000' };
  function escreve(g, txt, x0, y, ztopo, c) { [...txt].forEach((ch, i) => { const f = FONTE[ch] || FONTE[' ']; for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (f[r * 3 + q] === '1') g.set(x0 + i * 4 + q, y, ztopo - r, c); }); }

  // ---------- modelos ----------
  const M = {};
  M.picole = g => {
    g.cil(20, 20, 0, 13, z => z < 1 ? 1.6 : 1.9, () => '#e3c48e'); // palito
    g.box(18, 19, 1, 22, 21, 13, '#e3c48e');
    g.solido((x, y, z) => {
      if (x < 12 || x > 28 || y < 16 || y > 24 || z < 12 || z > 37) return null;
      const cx = Math.max(0, Math.abs(x - 20) - 4), cz = Math.max(0, z - 33);
      if (Math.hypot(cx, cz) > 4.2) return null;
      const ey = Math.abs(y - 20); if (ey > 4 - (Math.abs(x - 20) > 6 ? 0.6 : 0)) return null;
      const h = hsh(x, y, z);
      if (z >= 27) return h < 0.08 ? '#7a4a2e' : h < 0.14 ? '#f2c230' : '#5a3420'; // cobertura de chocolate com granulado
      const pinga = (x * 7) % 5 === 0 ? 27 - ((x * 13) % 6) : 27;
      if (z >= pinga) return '#5a3420';
      return h < 0.1 ? '#e05a7a' : h < 0.13 ? '#fff4f6' : '#f2b0c4';
    });
    g.tira(29, 20, 36, 5.5); // a dentada
  };
  M.refri = g => {
    const rf = z => z < 3 ? 6.5 : z < 27 ? 7.6 : z < 33 ? 7.6 - (z - 27) * 0.85 : z < 37 ? 2.7 : 3.1;
    g.cil(20, 20, 0, 38, rf, (x, y, z) => {
      const a = ang(x, y), d = Math.hypot(x - 20, y - 20);
      if (z < 3 && Math.cos(a * 5) > 0.6 && d > 5.5) return null; // pezinho de pétala
      if (z >= 37) return z === 38 || (Math.round(a * 8) % 2) ? '#c8322b' : '#a82620';
      if (z >= 35) return '#d9e8de';
      const brilho = Math.cos(a - 2.3) > 0.93;
      if (z >= 11 && z <= 22) { const onda = 16.5 + Math.sin(a * 2) * 2; return Math.abs(z - onda) < 0.8 ? '#f4f4f0' : brilho ? '#e0574f' : '#c8322b'; }
      return brilho ? '#7fc98a' : z > 27 ? '#3f9a4c' : '#2f8a3a';
    });
  };
  M.pacotes = g => {
    g.box(5, 16, 0, 16, 25, 24, (x, y, z) => z >= 9 && z <= 15 ? '#2a6fb0' : z > 22 ? '#e9e5da' : (x >= 8 && x <= 12 && z >= 17 && z <= 20 ? '#c8322b' : hsh(x, y, z) < 0.04 ? '#e3dfd2' : '#f6f3ea'));
    escreve(g, 'ARROZ', 1.5 + 4, 15, 14, '#f6f3ea');
    g.box(19, 18, 0, 31, 27, 20, (x, y, z) => z >= 13 ? (z >= 18 ? '#c9a53a' : '#f2c230') : (hsh(x, y, z) < 0.5 ? '#7a4a2e' : hsh(x + 1, y, z) < 0.5 ? '#5e3520' : '#efe2c4'));
    g.box(19, 17, 14, 31, 17, 17, '#c8322b');
    g.box(9, 5, 0, 30, 12, 6, (x, y, z) => x >= 17 && x <= 22 ? '#2a6fb0' : hsh(x, y, z) < 0.05 ? '#e8c25a' : '#f6d97a');
  };
  M.cafe = g => {
    g.cil(14, 23, 0, 29, z => z < 2 ? 6.2 : 6.6, (x, y, z) => z >= 17 && z <= 19 ? '#f4f0e6' : Math.cos(ang(x, y, 14, 23) - 2.3) > 0.9 ? '#e0574f' : '#c8322b');
    g.cil(14, 23, 30, 33, 4.6, '#3a3a40'); g.cil(14, 23, 34, 36, 2.2, '#f4f0e6');
    g.box(14, 14, 26, 15, 17, 28, '#3a3a40');
    g.cil(28, 13, 0, 11, z => 3.2 + z * 0.09, (x, y, z, d) => { const a = ang(x, y, 28, 13); return z === 11 ? (d < 3.6 ? (d < 1.2 ? '#7a4a2e' : '#4a2a18') : '#f4f4f0') : (Math.round(a * 6) % 2 ? '#e8ecee' : '#ffffff'); });
    for (let z = 13; z < 30; z++) { if (hsh(1, z, 3) < 0.2) continue; g.set(28 + Math.sin(z * 0.55) * 1.6, 13 + Math.cos(z * 0.4) * 0.8, z, z > 24 ? '#f2eee8' : '#ffffff'); }
  };
  M.cuscuz = g => {
    g.cil(20, 20, 0, 1, z => z ? 15 : 12, (x, y, z, d) => d > 13.2 ? '#3a8fd8' : '#f4f4f0');
    g.cil(20, 20, 2, 16, z => z < 13 ? 10.5 - z * 0.15 : 8.6 - (z - 13) * 1.3, (x, y, z) => { const h = hsh(x, y, z); return h < 0.25 ? '#e8b52a' : h < 0.45 ? '#f8d65a' : '#f2c230'; });
    g.solido((x, y, z) => { const d = Math.hypot(x - 21, y - 19) + Math.sin(ang(x, y, 21, 19) * 5) * 1.1; return d < 7 ? '#fbf8f0' : null; }, 10, 8, 17, 32, 30, 17);
    g.ell(21, 19, 18, 2.8, 2.8, 2.2, '#f29a1a');
  };
  M.misto = g => {
    const pao = (z0, top) => g.box(7, 9, z0, 33, 31, z0 + 3, (x, y, z) => {
      const borda = x <= 7 || x >= 33 || y <= 9 || y >= 31;
      if (borda) return '#a8642a';
      if (top && z === z0 + 3) return (x + y) % 7 === 0 ? '#7a4a1e' : hsh(x, y, z) < 0.3 ? '#d9963a' : '#e8b45a';
      return '#f3d8a0';
    });
    pao(0, false);
    g.box(6, 8, 4, 34, 32, 4, (x, y) => (x <= 7 || x >= 33 || y <= 9 || y >= 31) && hsh(x, y, 4) < 0.45 ? null : '#f6d04a');
    for (const [x, y, n] of [[6, 14, 3], [6, 24, 2], [34, 18, 3], [20, 8, 2], [27, 32, 3], [12, 32, 2]]) for (let k = 1; k <= n; k++) g.set(x, y, 4 - k, '#f6d04a');
    g.box(8, 10, 5, 32, 30, 5, (x, y) => (x <= 8 || x >= 32 || y <= 10 || y >= 30) ? '#e88a8a' : '#f2a0a0');
    pao(6, true);
  };
  M.coxinha = g => {
    g.solido((x, y, z) => {
      const d = Math.hypot(x - 20, y - 20);
      let r; if (z < 1) r = 7.5; else if (z <= 10) r = Math.sqrt(Math.max(0, 100 - (z - 10) ** 2)); else r = 10 * Math.pow(Math.max(0, 1 - (z - 10) / 19), 0.85);
      if (z > 29 || d > r) return null;
      const h = hsh(x, y, z); return h < 0.25 ? '#c87428' : h < 0.4 ? '#e8a050' : '#d98a3a';
    });
    g.solido((x, y, z) => { if (!g.tem(x, y, z)) return null; const d = Math.hypot(x - 30, y - 20, z - 11); if (d < 6) return null; if (d < 7.6) return hsh(x, y, z) < 0.3 ? '#e8963a' : '#f3e1b0'; return null; }, 20, 10, 2, 39, 30, 20);
    g.tira(30, 20, 11, 6);
  };
  M.casa = g => {
    for (let k = 0; k <= 12; k++) {
      g.box(8, 10 + k, 17 + k, 32, 30 - k, 17 + k, '#f2c94c');
      for (let x = 6; x <= 34; x++) for (const y of [8 + k, 9 + k, 31 - k, 32 - k]) if (y >= 8 + k && y <= 32 - k) g.set(x, y, 17 + k, k % 2 ? '#b04a26' : '#c4552e');
    }
    g.box(8, 10, 0, 32, 30, 16, (x, y, z) => {
      if (y === 10 && x >= 18 && x <= 22 && z <= 11) return z === 11 || x === 18 || x === 22 ? '#f4f0e6' : '#3f8f73';
      if (y === 10 && (x >= 11 && x <= 15 || x >= 25 && x <= 29) && z >= 6 && z <= 12) return z === 6 || z === 12 || x === 11 || x === 15 || x === 25 || x === 29 ? '#f4f0e6' : x === 13 || x === 27 ? '#3f8f73' : '#7fc4d8';
      return z < 3 ? '#e8a838' : hsh(x, y, z) < 0.05 ? '#e8bd40' : '#f2c94c';
    });
    g.box(1, 4, 0, 2, 5, 12, '#a86a3c'); g.box(0, 3, 9, 7, 3, 15, (x, y, z) => z === 9 || z === 15 || x === 0 || x === 7 ? '#c8322b' : '#f4f0e6');
    for (let x = 1; x <= 6; x++) if (x !== 4) g.set(x, 2, 12, '#c8322b');
  };
  M.guardasol = g => {
    g.box(20, 20, 0, 20, 20, 30, (x, y, z) => z % 6 < 3 ? '#f4f0e6' : '#c8322b');
    g.box(19, 19, 0, 21, 21, 1, '#c9d0d6');
    for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) {
      const d = Math.hypot(x - 20, y - 20), a = ang(x, y), lim = 17 - (Math.abs(Math.cos(a * 4)) > 0.92 ? 0 : 0.8);
      if (d > lim) continue;
      const z = Math.round(33 - d * 0.42), c = Math.floor((a + Math.PI) / (Math.PI / 4)) % 2 ? '#f2c230' : '#e8453c';
      g.set(x, y, z, c); if (d > 12) g.set(x, y, z - 1, mix(c, '#000000', 0.12));
    }
    g.cil(20, 20, 33, 35, 1.2, '#f4f0e6');
    g.ell(30, 10, 3.5, 3.6, 3.6, 3.6, (x, y, z) => z > 6 && Math.hypot(x - 30, y - 10) < 1.6 ? '#e9e3c8' : (x + z) % 4 === 0 ? '#4a8a2e' : '#5aa03a');
    g.linha([30.5, 10, 6], [32, 9, 12], 1, '#e86a92');
  };
  M.tapioca = g => {
    g.box(4, 5, 0, 36, 35, 0, (x, y) => x === 4 || x === 36 || y === 5 || y === 35 ? '#c8322b' : (x === 6 || x === 34 || y === 7 || y === 33) ? '#3a8fd8' : '#f6f3ea');
    // meia-lua dobrada: massa fina em cima e embaixo, recheio de coco aparecendo na borda curva
    g.solido((x, y, z) => {
      const d = Math.hypot(x - 20, y - 13); if (y < 13 || d > 17.5) return null;
      const t = d / 17.5, h = hsh(x, y, z), sobe = Math.round((1 - t * t) * 2.2), dobra = y <= 14;
      const zb = 1, zr0 = 2, zr1 = 3 + sobe, zt = 4 + sobe;
      if (z === zb) return d > 16.8 ? null : '#efe4c8';
      if (z === zt || (dobra && z > zb && z < zt)) return d > 16.2 ? null : (h < 0.12 ? '#cfa76a' : h < 0.22 ? '#e2c48e' : h < 0.6 ? '#f7f0de' : '#f1e6cc');
      if (z >= zr0 && z <= zr1) return d > 17.2 ? null : (h < 0.35 ? '#ffffff' : h < 0.45 ? '#e6cf9c' : '#fbf5e6');
      return null;
    }, 0, 0, 1, R - 1, R - 1, 8);
  };
  M.milho = g => {
    g.cil(20, 20, 6, 35, z => 6.4 - ((z - 21) / 15) ** 2 * 2.6, (x, y, z) => {
      const a = ang(x, y) + Math.PI, u = a / (Math.PI * 2) * 16, v = (z + (Math.floor(u) % 2) * 1.1) / 2.2;
      const fu = u - Math.floor(u), fv = v - Math.floor(v);
      if (z > 30 && hsh(x, y, z) < 0.35) return '#fff2a8';
      if (fu < 0.18 || fv < 0.2) return '#c98a1a';
      return (Math.floor(u) + Math.floor(v)) % 3 ? '#f6cc3a' : '#f2b82a';
    });
    for (let i = 0; i < 4; i++) {
      const th = i * Math.PI / 2 + 0.4;
      for (let t = 0; t <= 1.0001; t += 0.02) {
        const r = 6 + t * 10, z = 14 - t * 13 + Math.sin(t * 3) * 2, w = 3.2 * (1 - t * 0.7);
        for (let s = -w; s <= w; s += 0.5) {
          const x = 20 + Math.cos(th) * r - Math.sin(th) * s, y = 20 + Math.sin(th) * r + Math.cos(th) * s;
          g.set(x, y, z, mix('#6fa83e', '#d8dc8a', t));
        }
      }
    }
  };
  M.feijao = g => {
    // feijão macassar: rim de bichinho, creme, com o olho preto virado pra cima
    const grao = (cx, cy, cz, sc, rot) => {
      g.solido((x, y, z) => {
        let dx = (x - cx) / sc, dy = (y - cy) / sc; const dz = (z - cz) / sc;
        if (rot) { const q = dx; dx = dx * Math.cos(rot) - dy * Math.sin(rot); dy = q * Math.sin(rot) + dy * Math.cos(rot); }
        const zb = dz + (dx / 14) ** 2 * 3.2;
        if ((dx / 15) ** 2 + (dy / 9.5) ** 2 + (zb / 5.6) ** 2 > 1) return null;
        if (zb > 3.2 && Math.abs(dx) < 5.4 && Math.abs(dy) < 3.8) { const e = (dx / 5.4) ** 2 + (dy / 3.8) ** 2; if (e < 1) return Math.abs(dy) < 0.8 && Math.abs(dx) < 4 ? '#fbf6ea' : e < 0.62 ? '#2a1d18' : '#5a3a2a'; }
        const h = hsh(x, y, z); return h < 0.05 ? '#e2cfa8' : zb < -4 ? '#e8d8b4' : '#f1e5c8';
      }, Math.floor(cx - 15 * sc), Math.floor(cy - 15 * sc), Math.max(0, Math.floor(cz - 9 * sc)), Math.ceil(cx + 15 * sc), Math.ceil(cy + 15 * sc), Math.ceil(cz + 9 * sc));
    };
    grao(20, 19, 5.8, 1, 0.15);
    grao(7, 33, 3.2, 0.42, 0.9);
    grao(33, 33, 3.2, 0.42, -0.7);
  };
  M.espeto = g => {
    g.cil(20, 20, 0, 10, 1.1, '#d9b47a');
    g.box(13, 16, 10, 27, 24, 32, (x, y, z) => {
      const h = hsh(x, y, z), borda = x === 13 || x === 27 || y === 16 || y === 24;
      if (borda && z % 5 === 0) return '#6a3c16';
      if (h < 0.035) return '#4a7a2e';
      if (borda && h < 0.4) return '#e6b45a';
      return borda ? '#f2d690' : '#f6e8b0';
    });
    for (let z = 33; z <= 38; z++) g.set(20, 20, z, '#d9b47a');
  };
  M.ventilador = g => {
    g.box(17, 33, 4, 23, 35, 22, '#9aa3ad'); g.box(19, 27, 19, 21, 32, 21, '#9aa3ad');
    g.ell(20, 26, 22, 4, 4.5, 4, '#f4efe4');
    for (let z = 8; z <= 36; z++) for (let x = 6; x <= 34; x++) {
      const dx = x - 20, dz = z - 22, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
      if (d > 11.5 && d < 13) { g.set(x, 18, z, '#c9d0d6'); g.set(x, 22, z, '#c9d0d6'); }
      if (d < 12.5 && Math.abs(Math.sin(a * 6)) < 0.12 && d > 2.5) g.set(x, 18, z, '#c9d0d6');
      const pa = ((a + Math.PI * 2) % (Math.PI * 2 / 3)) / (Math.PI * 2 / 3);
      if (d < 10.5 && d > 1.5 && pa < 0.32) g.set(x, 20, z, pa < 0.05 ? '#3a7fb8' : '#5aa0d8');
      if (d <= 2.2) { g.set(x, 19, z, '#f4efe4'); g.set(x, 17, z, d < 1 ? '#c8322b' : '#f4efe4'); }
    }
  };
  M.toldo = g => {
    for (const [x, y] of [[5, 9], [35, 9], [5, 31], [35, 31]]) g.box(x, y, 0, x, y, y < 20 ? 22 : 30, '#a86a3c');
    for (let y = 8; y <= 32; y++) for (let x = 3; x <= 37; x++) g.set(x, y, 22 + (y - 8) * 0.36, Math.floor(x / 4) % 2 ? '#2a6fb0' : '#f4f0e6');
    for (let x = 3; x <= 37; x++) { const n = 2 + Math.round(Math.abs(Math.sin(x * Math.PI / 4)) * 2); for (let k = 1; k <= n; k++) g.set(x, 8, 22 - k, Math.floor(x / 4) % 2 ? '#2a6fb0' : '#f4f0e6'); }
    g.ell(20, 20, 3, 3.5, 3.5, 3.5, (x, y, z) => z > 5 && Math.hypot(x - 20, y - 20) < 1.5 ? '#e9e3c8' : '#5aa03a');
  };
  M.maquininha = g => {
    g.solido((x, y, z) => {
      if (x < 12 || x > 28 || y < 10 || y > 31 || z > 5) return null;
      const cx = Math.max(0, Math.abs(x - 20) - 6), cy = Math.max(0, Math.abs(y - 20.5) - 8.5); if (Math.hypot(cx, cy) > 2.2) return null;
      return z === 0 ? '#1f2326' : '#2f3438';
    });
    g.box(14, 22, 6, 26, 29, 6, (x, y) => x === 14 || x === 26 || y === 22 || y === 29 ? '#1f2326' : (y === 25 && x >= 16 && x <= 24 && (x % 2)) ? '#2a5a3a' : '#8fe0b4');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) g.box(15 + i * 4, 12 + j * 2.4, 6, 17 + i * 4, 12 + j * 2.4, 6, j === 3 ? ['#c8322b', '#f2c230', '#3f9a4c'][i] : '#e6e6e6');
    g.box(14, 1, 2, 26, 11, 3, (x, y) => (x >= 16 && x <= 18 && y >= 4 && y <= 6) ? '#d4a940' : y < 3 ? '#2a6fb0' : '#f2c230');
    for (let k = 0; k < 12; k++) g.box(15, 31 + Math.min(4, k * 0.4), 6 + k, 25, 31 + Math.min(4, k * 0.4), 6 + k, k % 3 === 1 ? '#d9d9d9' : '#ffffff');
  };
  M.registradora = g => {
    g.box(5, 6, 0, 35, 32, 6, (x, y, z) => y === 6 && z === 3 && x >= 17 && x <= 23 ? '#9aa3ad' : '#efe6d2');
    g.box(7, 2, 2, 33, 6, 5, '#d9cdb2');
    for (let x = 9; x <= 31; x += 2) for (let y = 3; y <= 5; y++) if (hsh(x, y, 1) < 0.55) g.set(x, y, 6, hsh(x, y, 2) < 0.5 ? '#c9d0d6' : '#e3b23c');
    g.box(7, 14, 7, 33, 32, 20, (x, y, z) => hsh(x, y, z) < 0.04 ? '#6fb4a0' : '#7fc4b0');
    for (let y = 7; y <= 14; y++) { const zt = 7 + Math.round((y - 7) * 0.7); g.box(7, y, 7, 33, y, zt, '#7fc4b0'); }
    const cores = ['#f4f4f0', '#f4f4f0', '#f2c230', '#c8322b', '#2a6fb0'];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const y = 8 + j * 2.4, zt = 7 + Math.round((y - 7) * 0.7) + 1; g.box(9 + i * 4, y, zt, 10 + i * 4, y + 1, zt, cores[(i + j * 2) % 5]); }
    g.box(13, 24, 21, 27, 30, 29, (x, y, z) => y === 24 && x > 13 && x < 27 && z > 22 && z < 28 ? (z >= 24 && z <= 26 && x % 3 !== 0 ? '#c8f29a' : '#2f5a2a') : '#5aa08c');
    g.box(34, 22, 12, 36, 24, 13, '#9aa3ad'); g.box(36, 22, 12, 37, 23, 18, '#9aa3ad'); g.ell(37, 22.5, 19, 1.5, 1.5, 1.5, '#c8322b');
  };
  M.radio = g => {
    g.solido((x, y, z) => {
      if (x < 6 || x > 34 || y < 15 || y > 25 || z < 3 || z > 24) return null;
      const cx = Math.max(0, Math.abs(x - 20) - 11), cz = Math.max(0, Math.abs(z - 13.5) - 7.5); if (Math.hypot(cx, cz) > 3) return null;
      if (y === 15) {
        if (Math.hypot(x - 13, z - 13) < 6.2) return (x + z) % 2 === 0 ? '#2f2f33' : '#c9d0d6';
        if (x >= 22 && x <= 31 && z >= 15 && z <= 20) return x === 27 ? '#c8322b' : z === 17 && x % 2 ? '#3a3a40' : '#f3e1a8';
      }
      return z === 3 ? '#9a2620' : hsh(x, y, z) < 0.05 ? '#b42a24' : '#c8322b';
    });
    for (const x of [24, 30]) g.cil(x, 14, 8, 10, 1.3, '#2f2f33');
    for (const x of [10, 30]) g.box(x, 20, 25, x, 20, 28, '#c9d0d6');
    g.box(10, 20, 29, 30, 20, 29, '#c9d0d6');
    g.linha([32, 23, 25], [35, 25, 33], 1, '#c9d0d6'); g.set(35, 25, 33, '#2f2f33');
  };
  M.tinta = (g, neg) => {
    const c = neg === 'barraca' ? '#2a6fb0' : '#e86a92', c2 = neg === 'barraca' ? '#f4f0e6' : '#f2c230';
    g.cil(18, 22, 0, 18, 9, (x, y, z) => z === 18 ? '#9aa3ad' : z >= 5 && z <= 13 ? (z === 9 ? c2 : c) : Math.cos(ang(x, y, 18, 22) - 2.3) > 0.9 ? '#eef2f4' : '#c9d0d6');
    g.cil(18, 22, 18, 18, 8, c);
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 1.2, n = 2 + Math.floor(hsh(i, 1, 2) * 9); for (let k = 0; k < n; k++) g.set(18 + Math.cos(a) * 9.6, 22 + Math.sin(a) * 9.6, 18 - k, c); }
    for (let x = 10; x <= 38; x++) for (let y = 21; y <= 23; y++) g.set(x, y, 20, x <= 15 ? c : x <= 18 ? '#c9d0d6' : '#b5773e');
    for (let x = 33; x <= 38; x++) g.set(x, 22, 21, '#b5773e');
    for (let t = 0; t <= Math.PI; t += 0.06) g.set(18 + Math.cos(t) * 9, 22, 18 + Math.sin(t) * 8, '#6a6f75');
    for (const [x, y] of [[5, 8], [8, 6], [31, 7]]) g.ell(x, y, 0, 3, 2.2, 0.6, c);
  };
  M.planta = g => {
    g.cil(20, 20, 0, 12, z => z > 10 ? 10 : 7 + z * 0.25, (x, y, z) => z > 10 ? '#b04a26' : hsh(x, y, z) < 0.06 ? '#b8502a' : '#c4552e');
    g.cil(20, 20, 12, 12, 9, '#5a3a28');
    const folhas = [[0, 26], [1.1, 22], [2.2, 27], [3.2, 20], [4.3, 24], [5.3, 21], [0.6, 15], [3.8, 16]];
    folhas.forEach(([th, H], i) => {
      const r0 = i > 5 ? 1.5 : 3.5;
      for (let k = 0; k <= H; k++) {
        const t = k / H, w = 2.6 * (1 - Math.pow(t, 1.6)) + 0.4, out = r0 + t * t * 5, cx = 20 + Math.cos(th) * out, cy = 20 + Math.sin(th) * out;
        for (let s = -w; s <= w; s += 0.5) {
          const x = cx - Math.sin(th) * s, y = cy + Math.cos(th) * s, borda = Math.abs(s) > w - 0.7;
          g.set(x, y, 13 + k, borda ? '#d8c84a' : (k % 4 < 1 ? '#5a9a4a' : '#2f6b3a'));
        }
      }
    });
  };
  M.balcao = (g, neg) => {
    const bar = neg === 'barraca';
    g.box(4, 12, 0, 36, 28, 17, (x, y, z) => {
      if (z <= 1) return '#3a3a40';
      if (bar) return y === 12 && x % 6 === 0 ? '#7a4a24' : hsh(x, y, z) < 0.12 ? '#9a5e32' : '#a86a3c';
      if (y === 12 || x === 4 || x === 36) return hsh(x, y, z) < 0.15 ? '#6faabd' : (x + z) % 9 === 0 ? '#5f9aad' : '#8ec5d6';
      return '#8ec5d6';
    });
    g.box(3, 11, 18, 37, 29, 19, (x, y, z) => z === 18 && (x === 3 || x === 37 || y === 11 || y === 29) ? (bar ? '#7a4a24' : '#c9d0d6') : bar ? '#c98a4a' : (hsh(x, y, z) < 0.1 ? '#d9e4e4' : '#eef4f4'));
    if (bar) { g.ell(27, 20, 23, 3.6, 3.6, 3.6, (x, y, z) => z > 25 && Math.hypot(x - 27, y - 20) < 1.6 ? '#e9e3c8' : '#5aa03a'); g.linha([27.5, 20, 26], [29, 19, 32], 1, '#e86a92'); }
    else {
      g.cil(27, 20, 20, 28, 4.2, (x, y, z) => { const h = hsh(x, y, z); return ['#e8453c', '#f2c230', '#3f9a4c', '#2a6fb0', '#e86a92', '#f4f0e6'][Math.floor(h * 6)]; });
      g.cil(27, 20, 29, 30, 4.6, '#c8322b');
      g.cil(13, 18, 20, 21, 3, '#f4f0e6'); g.box(11, 16, 22, 15, 19, 22, '#f2c230');
    }
  };
  M.cadeira = g => {
    const tubo = '#c9d0d6', fios = ['#e8453c', '#f2c230', '#3a8fd8', '#3f9a4c', '#e86a92'];
    for (const [x, y] of [[10, 10], [30, 10], [10, 27], [30, 27]]) g.box(x, y, 0, x, y, 14, tubo);
    g.box(10, 10, 15, 30, 28, 15, (x, y) => x === 10 || x === 30 || y === 10 || y === 28 ? tubo : y % 2 === 0 ? fios[(y / 2) % 5] : null);
    for (let z = 16; z <= 36; z++) { const y = 28 + Math.round((z - 16) * 0.22); for (let x = 10; x <= 30; x++) { if (x === 10 || x === 30 || z === 36) g.set(x, y, z, tubo); else if (z % 2 === 0) g.set(x, y, z, fios[(z / 2) % 5]); } }
    for (const x of [10, 30]) { g.box(x, 12, 22, x, 28, 22, tubo); g.box(x, 12, 15, x, 12, 22, tubo); }
  };
  M.banquinho = g => {
    g.cil(20, 20, 15, 17, 9, (x, y, z) => z === 17 && (x + y) % 5 === 0 ? '#8a5530' : '#a86a3c');
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.linha([20 + Math.cos(a) * 6, 20 + Math.sin(a) * 6, 14], [20 + Math.cos(a) * 9, 20 + Math.sin(a) * 9, 0], 2, '#8a5530'); }
    g.cil(20, 20, 6, 6, 7, (x, y, z, d) => d > 5.5 ? '#8a5530' : null);
    g.ell(20, 20, 20, 3.4, 3.4, 3.4, (x, y, z) => z > 22 && Math.hypot(x - 20, y - 20) < 1.5 ? '#e9e3c8' : '#5aa03a');
  };
  M.letreiro = (g, neg) => {
    const bar = neg === 'barraca', fundo = bar ? '#f4f0e6' : '#f2c94c', borda = bar ? '#2a6fb0' : '#c8322b', [l1, l2] = bar ? ['COCO', 'GELADO'] : ['BODEGA', 'ABERTA'];
    g.box(3, 18, 12, 37, 20, 35, (x, y, z) => x === 3 || x === 37 || z === 12 || z === 35 ? borda : fundo);
    escreve(g, l1, Math.round(20 - (l1.length * 4 - 1) / 2), 17, 31, borda);
    escreve(g, l2, Math.round(20 - (l2.length * 4 - 1) / 2), 17, 22, bar ? '#3f9a4c' : '#2a6fb0');
    for (const x of [8, 32]) g.linha([x, 16, 0], [x, 19, 13], 1, '#a86a3c');
    g.linha([20, 30, 0], [20, 21, 30], 1, '#a86a3c');
    g.cil(30, 8, 0, 5, 3, (x, y, z) => z === 5 ? borda : '#c9d0d6');
    g.linha([30, 8, 5], [34, 6, 14], 1, '#b5773e'); g.set(30, 8, 5, borda);
  };

  // ----- lugares inteiros (segundo ponto e andar de cima) -----
  const coqueiro = (g, X, Y, H) => {
    for (let z = 1; z <= H; z++) g.set(X + Math.sin(z * 0.18) * 1.2, Y, z, z % 3 ? '#8a6a48' : '#a8825a');
    const tx = X + Math.sin(H * 0.18) * 1.2;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; for (let t = 0; t <= 9; t++) g.set(tx + Math.cos(a) * t, Y + Math.sin(a) * t, H + 1 - (t * t) / 14, t > 6 ? '#7fb24a' : '#4f8f3a'); }
    g.ell(tx, Y, H - 0.5, 1.6, 1.6, 1.2, '#6b8a2e');
  };
  const telhado = (g, x0, y0, x1, y1, z0) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const m = Math.min(x - x0, x1 - x, y - y0, y1 - y), h = Math.floor(m / 2);
      for (let z = z0; z <= z0 + h; z++) g.set(x, y, z, z === z0 + h ? (m === 0 ? '#8f3a24' : (x + y) % 2 ? '#c4572e' : '#ad472a') : '#ad472a');
    }
  };
  const fachada = (g, x0, y0, x1, y1, z0, z1, parede, faixa) => {
    g.box(x0, y0, z0, x1, y1, z1, (x, y, z) => {
      const fr = y === y0 || x === x1;
      if (z <= z0 + 3 && fr) return (x + y + z) % 2 ? '#2a6fb0' : '#f4f4f0';
      if (faixa && z >= z1 - 4 && z <= z1 - 1 && fr) return '#f2c230';
      return hsh(x, y, z) < 0.05 ? mix(parede, '#000000', 0.08) : parede;
    });
  };
  M.lojaBodega = g => {
    g.box(1, 1, 0, 38, 38, 0, (x, y) => (x % 3 === 0 || y % 3 === 0) ? '#d9ccb6' : ((x / 3 | 0) + (y / 3 | 0)) % 2 ? '#e6dccb' : '#f1e4cb');
    fachada(g, 6, 6, 32, 30, 1, 15, '#7fd3c3', true);
    for (const [x0, x1] of [[10, 15], [21, 26]]) g.box(x0, 6, 1, x1, 6, 9, (x, y, z) => z === 9 || x === x0 || x === x1 ? '#c98a4a' : ['#e8453c', '#f2c230', '#3a8fd8', '#47a35b', '#e86a92'][(x * 3 + z * 5) % 5]);
    g.box(32, 12, 1, 32, 22, 9, (x, y, z) => z === 9 || y === 12 || y === 22 ? '#c98a4a' : ['#f2c230', '#e8453c', '#f4f4f0', '#47a35b'][(y * 7 + z * 3) % 4]);
    for (let x = 8; x <= 30; x += 2) g.set(x, 6, 13, '#c8322b'); for (let y = 8; y <= 28; y += 2) g.set(32, y, 13, '#c8322b');
    for (let x = 6; x <= 32; x++) for (let k = 0; k < 3; k++) g.set(x, 5 - k, 10 - k * 0.5, (x >> 1) % 2 ? '#e86a92' : '#f4f4f0');
    telhado(g, 5, 5, 33, 31, 16);
    for (let x = 6; x <= 32; x += 3) { g.set(x, 4, 15, ['#e86a92', '#f2c230', '#2a6fb0', '#47a35b'][(x / 3 | 0) % 4]); }
    coqueiro(g, 35, 34, 22);
    g.box(10, 1, 1, 12, 3, 3, '#c9d0d6'); g.box(14, 1, 1, 16, 3, 3, '#e8453c');
  };
  M.lojaBarraca = g => {
    g.solido((x, y, z) => z === 0 ? (x < 6 ? (hsh(x, y, 0) < 0.3 ? '#7fd3c3' : '#4fb8c8') : hsh(x, y, 0) < 0.15 ? '#e8cc88' : '#f3dca0') : null);
    g.box(10, 9, 1, 32, 31, 2, (x, y, z) => z === 2 && x % 3 === 0 ? '#8a5530' : '#a86a3c');
    for (const [x, y] of [[11, 10], [31, 10], [11, 30], [31, 30]]) g.box(x, y, 3, x, y, 16, '#8a5530');
    for (let k = 0; k <= 9; k++) for (let y = 7 + k; y <= 33 - k; y++) for (let x = 8 + k; x <= 34 - k; x++) {
      if (x === 8 + k || x === 34 - k || y === 7 + k || y === 33 - k || k === 9) g.set(x, y, 17 + k * 0.9, (x + y + k) % 3 ? '#d9b25a' : '#c49a40');
    }
    for (let x = 8; x <= 34; x++) for (const y of [7, 33]) if (x % 2) g.set(x, y, 16, '#c49a40');
    for (let y = 7; y <= 33; y++) for (const x of [8, 34]) if (y % 2) g.set(x, y, 16, '#c49a40');
    g.box(30, 13, 3, 32, 27, 8, '#a86a3c'); g.box(29, 13, 8, 33, 27, 8, '#c98a4a');
    g.box(25, 14, 3, 28, 19, 7, (x, y, z) => z >= 6 ? '#2a6fb0' : '#f4f4f0');
    for (const [x, y, z] of [[30, 15, 9], [31, 17, 9], [30, 19, 9], [31, 21, 9], [30.5, 18, 11]]) g.ell(x, y, z, 1.4, 1.4, 1.4, '#5aa03a');
    g.box(35, 14, 9, 35, 26, 14, (x, y, z) => y === 14 || y === 26 || z === 9 || z === 14 ? '#2a6fb0' : '#f4f0e6');
    escreve(g, 'COCO', 15, 36, 13, '#3f9a4c'); for (let y = 15; y <= 25; y++) for (let z = 9; z <= 13; z++) { const c = g.get(15, y, z); if (c) { g.set(15, y, z, null); } }
    for (let i = 0; i < 4; i++) for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if ((FONTE['COCO'[i]] || '')[r * 3 + q] === '1') g.set(36, 16 + i * 4 + q, 13 - r, '#3f9a4c');
    coqueiro(g, 4, 34, 24);
    g.box(38, 4, 1, 38, 4, 12, '#f4f0e6');
    for (let y = 0; y < R; y++) for (let x = 28; x < R; x++) { const d = Math.hypot(x - 38, y - 4); if (d <= 6.5) g.set(x, y, 13 - Math.round(d * 0.35), Math.floor((Math.atan2(y - 4, x - 38) + Math.PI) / (Math.PI / 4)) % 2 ? '#f2c230' : '#e8453c'); }
  };
  M.andar = g => {
    g.box(1, 1, 0, 38, 38, 0, (x, y) => (x % 3 === 0 || y % 3 === 0) ? '#d9ccb6' : '#ece2cf');
    fachada(g, 7, 7, 31, 29, 1, 12, '#7fd3c3', true);
    g.box(7, 7, 13, 31, 29, 13, '#f4f0e6');
    g.box(7, 7, 14, 31, 29, 25, (x, y, z) => hsh(x, y, z) < 0.05 ? '#e58fab' : '#f2a7bf');
    for (const x0 of [10, 22]) g.box(x0, 7, 17, x0 + 5, 7, 22, (x, y, z) => z === 17 || z === 22 || x === x0 || x === x0 + 5 ? '#f4f0e6' : z % 2 ? '#3f8f73' : '#2f735c');
    for (const y0 of [11, 21]) g.box(31, y0, 17, 31, y0 + 4, 22, (x, y, z) => z === 17 || z === 22 || y === y0 || y === y0 + 4 ? '#f4f0e6' : z % 2 ? '#3f8f73' : '#2f735c');
    g.box(9, 3, 14, 29, 6, 14, '#c9d0d6');
    for (let x = 9; x <= 29; x++) { g.set(x, 3, 18, '#2f2f33'); if (x % 2 === 1) for (let z = 15; z <= 17; z++) g.set(x, 3, z, '#2f2f33'); }
    for (let y = 3; y <= 6; y++) for (const x of [9, 29]) for (let z = 15; z <= 18; z++) if (y === 3 || z === 18) g.set(x, y, z, '#2f2f33');
    g.box(13, 4, 15, 13, 4, 16, '#c4552e'); g.ell(13, 4, 18, 1.5, 1.5, 1.5, '#4f8f3a');
    for (let x = 10; x <= 28; x += 3) g.set(x, 6, 11, ['#e86a92', '#f2c230', '#2a6fb0'][(x / 3 | 0) % 3]);
    telhado(g, 6, 6, 32, 30, 26);
    g.box(12, 7, 1, 16, 7, 8, (x, y, z) => x === 12 || x === 16 || z === 8 ? '#c98a4a' : '#e8453c');
  };

  M.deck = g => {
    g.solido((x, y, z) => z === 0 ? (hsh(x, y, 0) < 0.15 ? '#e8cc88' : '#f3dca0') : null);
    g.box(4, 4, 1, 36, 36, 2, (x, y, z) => z === 2 && x % 3 === 0 ? '#8a5530' : '#a86a3c');
    const mesa = (mx, my, cor) => {
      g.cil(mx, my, 3, 9, 0.8, cor); g.cil(mx, my, 10, 10, 5, cor);
      for (const dx of [-7, 7]) { g.box(mx + dx - 1, my - 1, 3, mx + dx + 1, my + 1, 6, cor); g.box(mx + dx + (dx < 0 ? -1 : 1), my - 1, 6, mx + dx + (dx < 0 ? -1 : 1), my + 1, 11, cor); }
      g.box(mx, my, 11, mx, my, 26, '#f4f0e6');
      for (let y = my - 11; y <= my + 11; y++) for (let x = mx - 11; x <= mx + 11; x++) { const d = Math.hypot(x - mx, y - my); if (d <= 11) g.set(x, y, 28 - Math.round(d * 0.4), Math.floor((Math.atan2(y - my, x - mx) + Math.PI) / (Math.PI / 4)) % 2 ? '#3a8fd8' : '#f4f0e6'); }
      g.ell(mx + 2, my - 1, 12, 1.4, 1.4, 1.4, '#5aa03a');
    };
    mesa(20, 20, '#e8453c');
  };
  M.terraco = g => {
    M.lojaBarraca(g);
    const sobe = [];
    for (const [k, c] of g.V) { const [x, y, z] = k.split(',').map(Number); if (z >= 16 && x >= 7 && x <= 35 && y >= 6 && y <= 34) sobe.push([x, y, z, c]); }
    for (const [x, y, z] of sobe) g.set(x, y, z, null);
    for (const [x, y, z, c] of sobe) g.set(x, y, Math.min(R - 1, z + 10), c);
    for (const [x, y] of [[11, 10], [31, 10], [11, 30], [31, 30]]) g.box(x, y, 16, x, y, 26, '#8a5530');
    g.box(9, 8, 16, 33, 32, 17, (x, y, z) => z === 17 && y % 3 === 0 ? '#8a5530' : '#a86a3c');
    for (let x = 9; x <= 33; x++) for (const y of [8, 32]) { g.set(x, y, 20, '#8a5530'); if (x % 3 === 0) g.box(x, y, 18, x, y, 19, '#8a5530'); }
    for (let y = 8; y <= 32; y++) { g.set(33, y, 20, '#8a5530'); if (y % 3 === 0) g.box(33, y, 18, 33, y, 19, '#8a5530'); }
    for (let y = 12; y <= 28; y++) { const z = 23 - Math.round(Math.sin((y - 12) / 16 * Math.PI) * 3); g.set(20, y, z, y % 2 ? '#e8453c' : '#f2c230'); g.set(21, y, z, y % 2 ? '#f2c230' : '#3a8fd8'); }
    for (let z = 3; z <= 16; z++) { g.set(6, 20, z, '#8a5530'); g.set(6, 24, z, '#8a5530'); if (z % 3 === 0) g.box(6, 21, z, 6, 23, z, '#a86a3c'); }
  };
  // o cofrinho de barro da semana: porquinho rosa pintado de florzinha, com a moeda caindo na fenda
  M.porquinho = g => {
    const corpo = (x, y, z) => {
      const h = hsh(x, y, z), fl = hsh(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3));
      if (fl > 0.93 && z > 12) return h < 0.5 ? '#fff6f0' : '#f2c230';   // florzinha pintada
      return z < 8 ? '#e0849f' : h < 0.12 ? '#ec98b0' : '#f4abc0';
    };
    g.ell(19, 20, 14, 13, 10, 9.5, corpo);
    g.ell(10, 20, 15, 4.5, 7.5, 7, corpo);   // anca
    for (let z = 9; z <= 19; z++) for (let y = 15; y <= 25; y++) for (let x = 30; x <= 33; x++) { const d = Math.hypot(y - 20, z - 14); if (d <= 4.4) g.set(x, y, z, x === 33 ? (Math.hypot(y - 18.5, z - 14) < 1 || Math.hypot(y - 21.5, z - 14) < 1 ? '#8a3a52' : '#f7c1d0') : '#f2b0c4'); }
    for (const [x, y] of [[12, 14], [12, 26], [25, 14], [25, 26]]) g.cil(x, y, 0, 5, 2.6, (xx, yy, z) => z === 0 ? '#c86a86' : '#ee9fb6');
    for (const y of [13, 27]) { g.box(25, y - 1, 21, 27, y + 1, 23, '#ec98b0'); g.set(26, y, 24, '#e0849f'); g.set(27, y, 24, '#ec98b0'); }   // orelhas
    for (const y of [16, 24]) { g.box(29, y, 17, 29, y, 18, '#10302b'); g.set(30, y, 18, '#fff'); }   // olhos
    g.box(15, 19, 22, 22, 21, 23, '#5a2a3a');   // fenda
    for (let t = 0; t < 10; t++) g.set(6 - Math.sin(t * 0.9) * 1.5, 20 + Math.cos(t * 0.9) * 1.5, 14 + t * 0.4, '#ec98b0');   // rabinho
    g.solido((x, y, z) => { const d = Math.hypot(x - 18.5, z - 29); return d <= 4.6 && y >= 19 && y <= 21 ? (d > 3.6 ? '#c9a020' : y === 19 && hsh(x, z, 1) < 0.3 ? '#ffe27a' : '#f2c230') : null; }, 13, 18, 24, 24, 22, 34);   // moeda
  };
  const QUAL = {
    freezer: 'picole', geladeira2: 'refri', gondola: 'pacotes', cafeteira: 'cafe', cuscuzeira: 'cuscuz', sanduicheira: 'misto', estufa: 'coxinha', casa: 'casa',
    guardasol: 'guardasol', tapioqueira: 'tapioca', panela: 'milho', fogareiro: 'feijao', churrasqueira: 'espeto',
    'ponto:bodega': 'lojaBodega', 'ponto:barraca': 'lojaBarraca', andar: 'andar', maquininha: 'maquininha', registradora: 'registradora', radio: 'radio', pintura: 'tinta', plantas: 'planta', formica: 'balcao', letreiro: 'letreiro', porquinho: 'porquinho'
  };
  const qual = (id, neg) => id === 'andar' ? (neg === 'barraca' ? 'terraco' : 'andar') : id === 'deck' ? 'deck' : id === 'ventilador' ? (neg === 'barraca' ? 'toldo' : 'ventilador') : id === 'cadeiras' ? (neg === 'barraca' ? 'banquinho' : 'cadeira') : QUAL[id];

  // ---------- Three ----------
  let ren = null, cena, cam, base, sol, falhou = false;
  const malhas = {};
  function inicia() {
    if (ren || falhou) return !!ren;
    try {
      ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    } catch (e) { falhou = true; return false; }
    ren.setPixelRatio(1); ren.setClearColor(0x000000, 0);
    ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
    cena = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(26, 1, 0.1, 30); cam.position.set(0, 1.25, 3.05); cam.lookAt(0, 0.47, 0);
    cena.add(new THREE.HemisphereLight(0xfff4dc, 0x9a8460, 0.62));
    sol = new THREE.DirectionalLight(0xfff0d8, 0.72); sol.position.set(-1.2, 2.6, 1.4); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: 0.1, far: 8 }); sol.shadow.radius = 3; sol.shadow.bias = -0.002;
    cena.add(sol);
    const fill = new THREE.DirectionalLight(0xdce8ff, 0.22); fill.position.set(1.6, 0.8, 1.2); cena.add(fill);
    base = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShadowMaterial({ opacity: 0.3 }));
    base.rotation.x = -Math.PI / 2; base.receiveShadow = true; cena.add(base);
    return true;
  }
  function malha(id, neg) {
    const q = qual(id, neg); if (!q) return null;
    const key = q + ':' + (neg || '');
    if (malhas[key]) return malhas[key];
    const g = Grade(); M[q](g, neg);
    const vis = [];
    for (const [k, c] of g.V) { const [x, y, z] = k.split(',').map(Number); if (!g.tem(x + 1, y, z) || !g.tem(x - 1, y, z) || !g.tem(x, y + 1, z) || !g.tem(x, y - 1, z) || !g.tem(x, y, z + 1) || !g.tem(x, y, z - 1)) vis.push([x, y, z, c]); }
    let mnx = R, mxx = 0, mny = R, mxy = 0, mxz = 0;
    for (const [x, y, z] of vis) { mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); mxz = Math.max(mxz, z); }
    const cx = (mnx + mxx) / 2, cy = (mny + mxy) / 2, tam = Math.max(mxx - mnx, mxy - mny, mxz) + 1;
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), vis.length);
    const m = new THREE.Matrix4(), col = new THREE.Color();
    vis.forEach(([x, y, z, c], i) => {
      m.makeTranslation(x - cx, z + 0.5, -(y - cy)); mesh.setMatrixAt(i, m);
      const j = 1 + (hsh(x, y, z) - 0.5) * 0.07; col.set(c); col.r = Math.min(1, col.r * j); col.g = Math.min(1, col.g * j); col.b = Math.min(1, col.b * j);
      mesh.setColorAt(i, col);
    });
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = true;
    const grp = new THREE.Group(); grp.add(mesh); const s = 0.9 / tam; grp.scale.set(s, s, s); grp.visible = false; cena.add(grp);
    return (malhas[key] = grp);
  }

  // ---------- gente solta (v70): boneco do jogo inteiro, com gesto de quem ele é ----------
  const gente = {};   // chave -> { spec, gesto }
  const figs = {};
  function figura(k) {
    const d = gente[k]; if (!d || typeof G3 === 'undefined') return null;
    const ck = JSON.stringify(d.spec);
    if (figs[k] && figs[k].ck === ck) return figs[k];
    if (figs[k]) cena.remove(figs[k].grp);
    const f = G3.partes(d.spec), root = new THREE.Group(), dentro = new THREE.Group(); root.add(dentro);
    const C0 = [2, 0.5, 0], piv = {}, mat = new THREE.MeshLambertMaterial({ color: 0xffffff }), m4 = new THREE.Matrix4(), col = new THREE.Color();
    for (const pt in f.partes) {
      const p = f.partes[pt], w = p.w, vis = [];
      const tem = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < w.NX && y < w.NY && z < w.NZ && w.col[w.I(x, y, z)] !== 0;
      for (let z = 0; z < w.NZ; z++) for (let y = 0; y < w.NY; y++) for (let x = 0; x < w.NX; x++) {
        const c = w.col[w.I(x, y, z)]; if (!c) continue;
        if (tem(x + 1, y, z) && tem(x - 1, y, z) && tem(x, y + 1, z) && tem(x, y - 1, z) && tem(x, y, z + 1) && tem(x, y, z - 1)) continue;
        vis.push([x, y, z, c & 0xffffff]);
      }
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, vis.length);
      vis.forEach(([x, y, z, c], i) => { m4.makeTranslation(x + 0.5, z + 0.5, -(y + 0.5)); mesh.setMatrixAt(i, m4); col.setHex(c); mesh.setColorAt(i, col); });
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.castShadow = true;
      const pg = new THREE.Group();
      pg.position.set(p.piv[0] - C0[0], p.piv[2] - C0[2], -(p.piv[1] - C0[1]));
      mesh.position.set(p.o[0] - p.piv[0], p.o[2] - p.piv[2], -(p.o[1] - p.piv[1]));
      pg.add(mesh); dentro.add(pg); piv[pt] = pg;
    }
    const s = 1.06 / Math.max(24, f.alto); root.scale.set(s, s, s); root.visible = false;
    const grp = new THREE.Group(); grp.add(root); cena.add(grp);
    return (figs[k] = { grp, root, dentro, piv, ck, alto: f.alto });
  }
  // gestos: cada jeito de ser tem um corpo
  function gesto(F, nome, t, sem, agacha) {
    const P = F.piv, z = (pt, a, b) => { if (P[pt]) { P[pt].rotation.z = a; P[pt].rotation.x = b || 0; P[pt].rotation.y = 0; } };
    let pulo = 0, lado = 0, giro = 0, inclina = 0, tomba = 0;
    z('pE', 0); z('pD', 0); z('bE', 0); z('bD', 0); z('corpo', 0);
    if (agacha && nome !== 'danca') {   // foto do time: mãos no joelho, cada um com seu jeitinho
      const vivo = nome === 'ri' ? Math.abs(Math.sin(t * 9)) * 0.35 : nome === 'corre' ? Math.abs(Math.sin(t * 12)) * 0.3 : Math.max(0, Math.sin(t * 2 + sem)) * 0.12;
      z('pE', 0.45, 0.28); z('pD', 0.45, -0.28); z('corpo', -0.24 + (nome === 'ri' ? Math.sin(t * 9) * 0.05 : 0));
      z('bE', 0.5, 0.36); z('bD', 0.5, -0.36);
      if (nome === 'cochicha') { z('bD', 2.0, 0.55); giro = Math.sin(t * 1.1 + sem) * 0.3; }
      F.dentro.position.set(0, -0.9 + vivo, 0); F.dentro.rotation.set(0, 0, 0);
      return giro;
    }
    if (nome === 'dono') {          // você: mão na cintura, peito estufado
      z('bE', 0.25, 0.75); z('bD', 0.25, -0.75); pulo = Math.max(0, Math.sin(t * 1.8)) * 0.2; inclina = 0.04;
    } else if (nome === 'ri') {           // piadista: gargalhada, mão pra cima abanando
      const r = Math.sin(t * 13);
      pulo = Math.abs(r) * 0.7; inclina = 0.1 + r * 0.04;
      z('bD', 2.7 + Math.sin(t * 7) * 0.22, -0.35 - Math.sin(t * 7) * 0.3); z('bE', 0.7, -0.5);
    } else if (nome === 'cochicha') { // fofoca: mão na boca, olhando pros lados
      giro = Math.sin(t * 1.1 + sem) * 0.45; tomba = 0.12;
      z('bD', 2.25, 0.62); z('bE', -0.25, 0.55); z('corpo', -0.08);
    } else if (nome === 'coracao') {  // coração mole: mão no peito, balançando
      tomba = Math.sin(t * 1.6) * 0.09; pulo = Math.max(0, Math.sin(t * 3.2)) * 0.25;
      z('bD', 1.25, 0.8); z('bE', 1.2, 0.85 + Math.sin(t * 1.6) * 0.1);
    } else if (nome === 'corre') {    // avexado: corre no lugar
      const a = Math.sin(t * 15) * 0.8;
      pulo = Math.abs(Math.sin(t * 15)) * 1.1;
      z('pE', a); z('pD', -a); z('bE', -a * 0.9 + 0.2, 0.15); z('bD', a * 0.9 + 0.2, -0.15); z('corpo', -0.16);
    } else if (nome === 'cruza') {    // calado: braços cruzados, um aceno de cabeça de vez em quando
      const aceno = Math.pow(Math.max(0, Math.sin(t * 1.3 + sem)), 10);
      z('bE', 1.45, -0.78); z('bD', 1.55, 0.78); z('corpo', -aceno * 0.14); z('pD', Math.max(0, Math.sin(t * 6)) * 0.15);
    } else if (nome === 'danca') {    // hover: forró pé de serra
      const a = Math.sin(t * 9);
      lado = Math.sin(t * 4.5) * 2.2; pulo = Math.abs(a) * 0.5; giro = Math.sin(t * 2.25) * 0.5;
      z('pE', a * 0.4); z('pD', -a * 0.4); z('bE', 1.4, 0.45); z('bD', 1.8 + a * 0.15, 0.3); z('corpo', Math.sin(t * 4.5) * 0.05);
    }
    F.dentro.position.set(0, pulo, lado);
    F.dentro.rotation.set(tomba, 0, inclina);
    return giro;
  }

  // ---------- os cards ----------
  let itens = [], laco = null, t0 = 0, painelAt = null;
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function liga(raiz, neg) {
    itens = itens.filter(it => it.cv.isConnected);
    const novos = [...raiz.querySelectorAll('canvas[data-vit]')].filter(cv => !itens.some(it => it.cv === cv));
    if (!novos.length && !itens.length) return;
    if (!inicia()) { document.body.classList.add('sem-vit'); return; }
    document.body.classList.add('com-vit');
    for (const cv of novos) {
      const id = cv.dataset.vit;
      if (id.startsWith('gente:')) {
        const F = figura(id.slice(6)); if (!F) continue;
        const card = cv.parentElement, it = { cv, grp: F.grp, F, card, gente: gente[id.slice(6)], hover: false, sem: hsh(itens.length, 5, 1) * 6, rot: 0, vel: 0, alvo: 0, pulo: 0 };
        for (const el of [card, ...raiz.querySelectorAll(`[data-danca="${id.slice(6)}"]`)]) {
          el.addEventListener('pointerenter', () => { it.hover = true; });
          el.addEventListener('pointerleave', () => { it.hover = false; });
        }
        itens.push(it); continue;
      }
      const grp = malha(id, neg); if (!grp) continue;
      const card = cv.closest('.nm') || cv.parentElement, it = { cv, grp, card, rot: hsh(itens.length, 3, 7) * 6, vel: 0.55, alvo: 0.55, pulo: 0 };
      card.addEventListener('pointerenter', () => { it.alvo = 2.4; });
      card.addEventListener('pointerleave', () => { it.alvo = 0.55; });
      itens.push(it);
    }
    if (!laco) { t0 = performance.now(); laco = requestAnimationFrame(passo); }
  }
  function pula(id) { for (const it of itens) if (it.cv.dataset.vit === id) { it.pulo = 1; it.vel = 9; } }
  let ult = 0;
  function passo(t) {
    itens = itens.filter(it => it.cv.isConnected);
    if (!itens.length) { laco = null; return; }
    laco = requestAnimationFrame(passo);
    const dt = Math.min(0.05, (t - (ult || t)) / 1000); ult = t;
    const parado = reduz();
    for (const it of itens) {
      const r = it.cv.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.width < 4) continue;
      const W = Math.round(r.width * Math.min(2, devicePixelRatio || 1)), H = Math.round(r.height * Math.min(2, devicePixelRatio || 1));
      if (it.cv.width !== W || it.cv.height !== H) { it.cv.width = W; it.cv.height = H; }
      if (ren.domElement.width !== W || ren.domElement.height !== H) { ren.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
      if (it.F) {
        const tt = (t - t0) / 1000;
        cam.position.set(0, 0.62, 3.3); cam.lookAt(0, 0.5, 0);
        it.grp.visible = true; it.F.root.visible = true;
        const g = parado ? 0 : gesto(it.F, it.hover ? 'danca' : it.gente.gesto, tt + it.sem, it.sem, it.gente.agacha);
        it.F.root.rotation.y = -Math.PI / 2 + (it.cv.classList.contains('ft-fig') ? 0.1 : 0.38) + g;
        ren.render(cena, cam);
        it.grp.visible = false;
        cam.position.set(0, 1.25, 3.05); cam.lookAt(0, 0.47, 0);
        const c = it.cv.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(ren.domElement, 0, 0);
        continue;
      }
      it.vel += (it.alvo - it.vel) * Math.min(1, dt * 3);
      if (!parado) it.rot += it.vel * dt;
      it.pulo = Math.max(0, it.pulo - dt * 1.4);
      const tt = (t - t0) / 1000, longe = it.card.classList.contains('longe');
      it.grp.visible = true;
      it.grp.rotation.y = parado ? -0.6 : it.rot;
      it.grp.position.y = parado ? 0.06 : 0.08 + Math.sin(tt * 1.6 + it.rot * 0.1) * 0.035 + Math.sin(it.pulo * Math.PI) * 0.35;
      ren.render(cena, cam);
      it.grp.visible = false;
      const c = it.cv.getContext('2d'); c.clearRect(0, 0, W, H);
      c.filter = longe ? 'saturate(.55)' : 'none';
      c.drawImage(ren.domElement, 0, 0);
    }
  }
  return { liga, pula, gente, tem: id => !!qual(id, 'bodega') || !!qual(id, 'barraca'), _M: M };
})();
window.VIT = VIT;
