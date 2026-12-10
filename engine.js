const VF = (() => {
  const hx = h => parseInt(h.slice(1), 16);
  function World(NX, NY, NZ) {
    const col = new Uint32Array(NX * NY * NZ), emi = new Uint8Array(NX * NY * NZ);
    const I = (x, y, z) => x + NX * (y + NY * z);
    const inb = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < NX && y < NY && z < NZ;
    function set(x, y, z, c, e) {
      if (!inb(x, y, z)) return;
      const i = I(x, y, z);
      if (c == null) { col[i] = 0; emi[i] = 0; return; }
      col[i] = hx(c) | 0x1000000; emi[i] = e ? 1 : 0;
    }
    function box(x0, y0, z0, x1, y1, z1, c, e) {
      for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, z, c, e);
    }
    const solid = (x, y, z) => inb(x, y, z) && col[I(x, y, z)] !== 0;
    return { NX, NY, NZ, col, emi, I, set, box, solid, F: null, cache: {}, lamps: [] };
  }
  const hash = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0;

  const P = {
    agua: '#7fd3c3', branco: '#f3eee2', rosa: '#e86a92', rosaE: '#c24f77', amarelo: '#f2c230',
    azul: '#2a5aa6', azulejoW: '#eef2f6', rodape: '#2e4f7a', vermelho: '#c8322b',
    telha: '#c4572e', telha2: '#ad472a', telha3: '#8f3a24', cumeeira: '#9a3b22',
    asfalto: '#4b5160', asfalto2: '#454a58', faixa: '#e9c43a', zebra: '#ecebe4',
    lad: '#efe5d3', lad2: '#f2d3bd', rejunte: '#d6c6ad', ladC: '#c4543d', meiofio: '#e9e6dc',
    piso: '#b5654b', aco: '#3f8f73', aco2: '#2f735c', madeira: '#a8693c', madeira2: '#c98a4a',
    veneziana: '#2f62b5', veneziana2: '#244e93', caramelo: '#c98a3e', caramelo2: '#a8692c', focinho: '#e6b77e',
    pele: '#8d5a3b', cabelo: '#e6e1d8', chita: '#e8473a', folha: '#3f9a4c', folha2: '#2f7d3d',
    tronco: '#8b6a4b', tronco2: '#6f5238', coco: '#7a5a2a', vaso: '#b5562f', cadeira: '#d8382f',
    plastico: '#f4f4f0', cajuina: '#e8b33a', poste: '#6b7380', luz: '#fff1b8', tinta: '#2b2433'
  };

  const G = {
    M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'],
    E: ['111', '100', '110', '100', '111'], R: ['110', '101', '110', '101', '101'], C: ['011', '100', '100', '100', '011'],
    A: ['010', '101', '111', '101', '101'], D: ['110', '101', '101', '101', '110'], I: ['1', '1', '1', '1', '1'],
    H: ['101', '101', '111', '101', '101'], O: ['010', '101', '101', '101', '010'], U: ['101', '101', '101', '101', '111'],
    S: ['011', '100', '010', '001', '110'], J: ['001', '001', '001', '101', '010'], P: ['110', '101', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], T: ['111', '010', '010', '010', '010'], B: ['110', '101', '110', '101', '110'], F: ['111', '100', '110', '100', '100'], L: ['100', '100', '100', '100', '111'],
    K: ['101', '101', '110', '101', '101'], Q: ['010', '101', '101', '110', '011'], V: ['101', '101', '101', '101', '010'], W: ['10001', '10001', '10101', '11011', '10001'],
    X: ['101', '101', '010', '101', '101'], Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
    '0': ['111', '101', '101', '101', '111'], '1': ['01', '11', '01', '01', '01'], '2': ['110', '001', '010', '100', '111'], '3': ['110', '001', '010', '001', '110'], '4': ['101', '101', '111', '001', '001'],
    '5': ['111', '100', '110', '001', '110'], '6': ['011', '100', '110', '101', '010'], '7': ['111', '001', '010', '010', '010'], '8': ['010', '101', '010', '101', '010'], '9': ['010', '101', '011', '001', '110'],
    '!': ['1', '1', '1', '0', '1'], '-': ['00', '00', '11', '00', '00'], '.': ['0', '0', '0', '0', '1'], "'": ['1', '1', '0', '0', '0'], '&': ['010', '101', '010', '101', '011'],
    ' ': ['0', '0', '0', '0', '0']
  };
  // writes text; put(c, zrow, i) where c = column offset along reading direction
  function text(str, zTop, put) {
    let c = 0;
    for (const ch of str) {
      const base = ch.normalize('NFD')[0], marca = ch.normalize('NFD').slice(1), g = G[base] || G[' '];
      const acc = /\u0301/.test(marca), til = /\u0303|\u0302/.test(marca);
      for (let r = 0; r < 5; r++) for (let k = 0; k < g[r].length; k++) if (g[r][k] === '1') put(c + k, zTop - r);
      if (acc) put(c + 1, zTop + 1), put(c + 2, zTop + 1);
      if (til) put(c, zTop + 1), put(c + 1, zTop + 2), put(c + 2, zTop + 1);
      if (base === 'C' && /\u0327/.test(marca)) put(c + 1, zTop - 5);
      c += g[0].length + 1;
    }
  }

  const AZ = ['1001', '0110', '0110', '1001'];
  const pick = (arr, h) => arr[h % arr.length];

  function bodega(w) {
    const { set, box, solid, NX, NY } = w;
    w.lamps = LAMPS_BODEGA;
    // chão: rua e calçada de ladrilho
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const street = x >= 58 || y >= 56;
      if (street) {
        let c = hash(x, y, 0) % 5 === 0 ? P.asfalto2 : P.asfalto;
        if (x === 62 && y < 54 && ((y >> 2) & 1)) c = P.faixa;
        if (y === 60 && x < 56 && ((x >> 2) & 1)) c = P.faixa;
        if (y >= 57 && y <= 62 && x >= 42 && x <= 54 && x % 3 < 2) c = P.zebra;
        set(x, y, 0, c);
      } else {
        const lx = x % 4, ly = y % 4;
        let c = (lx === 0 || ly === 0) ? P.rejunte : (lx === 2 && ly === 2) ? P.ladC : (((x >> 2) + (y >> 2)) % 2 ? P.lad : P.lad2);
        if (x === 57 || y === 55) { set(x, y, 0, P.meiofio); set(x, y, 1, P.meiofio); continue; }
        set(x, y, 0, P.rejunte); set(x, y, 1, c);
      }
    }
    // bodega: 46 x 44 voxels, pé-direito 20
    box(4, 4, 0, 49, 47, 1, P.piso);
    box(4, 4, 2, 49, 47, 23, P.agua);
    for (let z = 2; z <= 7; z++) {
      for (let y = 4; y <= 47; y++) set(49, y, z, z === 2 ? P.rodape : z === 7 ? P.azul : AZ[(z - 3) % 4][(47 - y) % 4] === '1' ? P.azul : P.azulejoW);
      for (let x = 4; x <= 49; x++) set(x, 47, z, z === 2 ? P.rodape : z === 7 ? P.azul : AZ[(z - 3) % 4][x % 4] === '1' ? P.azul : P.azulejoW);
    }
    for (let z = 3; z <= 23; z++) for (const k of [0, 1]) {
      set(48 + k, 47, z, P.branco); set(4 + k, 47, z, P.branco);
      set(49, 46 + k, z, P.branco); set(49, 4 + k, z, P.branco);
    }
    for (let z = 22; z <= 23; z++) { for (let y = 4; y <= 47; y++) set(49, y, z, P.branco); for (let x = 4; x <= 49; x++) set(x, 47, z, P.branco); }
    // letreiros pintados
    box(6, 47, 12, 47, 47, 19, P.amarelo);
    box(49, 6, 12, 49, 45, 19, P.amarelo);
    // porta A aberta com balcão
    box(48, 30, 2, 49, 39, 10, null);
    for (let y = 30; y <= 39; y++) for (let z = 2; z <= 10; z++) {
      const h = hash(47, y, z);
      set(47, y, z, (z - 2) % 3 === 0 ? P.madeira : pick([P.vermelho, P.amarelo, '#3a8fd8', P.plastico, '#47a35b', P.rosa, P.tinta], h), 1);
    }
    for (let y = 30; y <= 39; y++) set(49, y, 11, y % 2 ? P.aco : P.aco2);
    box(48, 31, 2, 48, 38, 4, P.madeira); box(48, 31, 4, 48, 38, 4, P.madeira2);
    set(48, 32, 5, P.plastico); set(48, 33, 5, P.amarelo); set(48, 36, 5, P.rosa);
    // porta B meio arriada
    box(48, 14, 2, 49, 23, 5, null);
    for (let y = 14; y <= 23; y++) {
      for (let z = 2; z <= 5; z++) set(47, y, z, (z === 2) ? P.madeira : pick([P.amarelo, '#3a8fd8', P.vermelho, P.plastico, P.tinta], hash(47, y, z)), 1);
      for (let z = 6; z <= 11; z++) set(49, y, z, z % 2 ? P.aco : P.aco2);
    }
    // porta de madeira rosa e janela com veneziana
    box(33, 47, 2, 33, 47, 11, P.branco); box(42, 47, 2, 42, 47, 11, P.branco);
    box(34, 47, 2, 41, 47, 11, null);
    for (let x = 34; x <= 41; x++) for (let z = 2; z <= 11; z++)
      set(x, 46, z, (x === 34 || x === 37 || x === 38 || x === 41 || z === 2 || z === 7 || z === 11) ? P.rosaE : P.rosa);
    set(37, 46, 6, P.amarelo); set(32, 48, 10, P.luz, 1); set(32, 48, 11, P.tinta);
    box(11, 47, 6, 22, 47, 11, P.branco); box(12, 47, 7, 21, 47, 11, null);
    for (let x = 12; x <= 21; x++) for (let z = 7; z <= 11; z++) set(x, 46, z, (x === 16 || x === 17) ? P.veneziana2 : z % 2 ? P.veneziana : P.veneziana2);
    box(25, 47, 8, 30, 47, 10, P.plastico);
    for (let x = 26; x <= 29; x++) if (x !== 28) set(x, 47, 9, P.tinta);
    // bandeirinhas
    const cores = [P.rosa, P.amarelo, P.azul, P.folha, P.vermelho, P.plastico];
    for (let k = 0, x = 6; x + 1 <= 47; k++, x += 3) {
      const c = cores[k % 6]; set(x, 49, 21, c); set(x + 1, 49, 21, c); set(x, 49, 20, c); set(x + 2, 49, 21, P.tinta);
    }
    for (let k = 0, y = 45; y - 1 >= 6; k++, y -= 3) {
      const c = cores[(k + 2) % 6]; set(51, y, 21, c); set(51, y - 1, 21, c); set(51, y, 20, c); set(51, y - 2, 21, P.tinta);
    }
    // toldo listrado
    for (let y = 13; y <= 40; y++) {
      const c = (y >> 1) & 1 ? P.rosa : P.plastico;
      set(50, y, 11, c); set(51, y, 11, c); set(52, y, 10, c); set(53, y, 10, c);
      if (y % 2 === 0) set(53, y, 9, c);
    }
    // telhado de quatro águas, telha capa-canal
    for (let y = 3; y <= 48; y++) for (let x = 3; x <= 50; x++) {
      const dx = Math.min(x - 3, 50 - x), dy = Math.min(y - 3, 48 - y), m = Math.min(dx, dy), h = Math.floor(m / 3);
      let c;
      if (m === 0) c = P.telha3;
      else if (dx === dy || m >= 21) c = P.cumeeira;
      else if (dx < dy) c = (y % 2 ? P.telha : P.telha2);
      else c = (x % 2 ? P.telha : P.telha2);
      for (let z = 24; z <= 24 + h; z++) set(x, y, z, z === 24 + h ? c : P.telha2);
    }
    // cadeiras, mesa e cajuína
    for (const [x0, bx] of [[11, 11], [19, 21]]) {
      for (const [lx, ly] of [[0, 0], [2, 0], [0, 2], [2, 2]]) box(x0 + lx, 51 + ly, 2, x0 + lx, 51 + ly, 3, P.cadeira);
      box(x0, 51, 4, x0 + 2, 53, 4, P.cadeira); box(bx, 51, 5, bx, 53, 7, P.cadeira);
    }
    for (const [lx, ly] of [[15, 51], [17, 51], [15, 53], [17, 53]]) box(lx, ly, 2, lx, ly, 4, P.plastico);
    box(15, 51, 5, 17, 53, 5, P.plastico);
    box(16, 52, 6, 16, 52, 8, P.cajuina); set(16, 52, 9, P.vermelho); set(17, 53, 6, P.plastico);
    // vasos
    for (const x0 of [30, 43]) {
      box(x0, 48, 2, x0 + 1, 49, 3, P.vaso);
      for (let z = 4; z <= 7; z++) for (let y = 47; y <= 50; y++) for (let x = x0 - 1; x <= x0 + 2; x++) {
        const d = Math.hypot(x - x0 - 0.5, y - 48.5, (z - 5) * 1.2), h = hash(x, y, z);
        if (d < 2.1 && y <= 50 && !solid(x, y, z)) set(x, y, z, h % 9 === 0 ? P.rosa : h % 2 ? P.folha : P.folha2);
      }
    }
    // engradados
    box(50, 42, 2, 52, 45, 4, P.amarelo); box(50, 42, 5, 52, 45, 7, P.vermelho);
    for (let y = 42; y <= 45; y++) for (let x = 50; x <= 52; x++) if ((x + y) % 2) set(x, y, 7, P.tinta);
    person(w, 52, 32, 2, 'socorro', 'x');
    // cachorro caramelo deitado na esquina
    box(48, 50, 2, 52, 52, 3, P.caramelo); box(49, 52, 2, 52, 52, 2, P.focinho);
    box(53, 50, 2, 55, 52, 4, P.caramelo); box(56, 51, 2, 56, 52, 3, P.focinho); set(56, 51, 3, P.tinta);
    set(53, 50, 5, P.caramelo2); set(53, 52, 5, P.caramelo2); set(55, 51, 4, P.tinta); set(55, 52, 4, P.tinta);
    set(47, 51, 3, P.caramelo); set(46, 51, 4, P.caramelo2);
    // poste da esquina
    box(56, 54, 2, 56, 54, 29, P.poste); set(56, 53, 9, P.vermelho); set(56, 53, 10, P.plastico); box(57, 54, 29, 59, 54, 29, P.poste); set(59, 54, 28, P.luz, 1);
    palm(w, 54, 8, 2, 34, 1);
  }

  // faces visíveis: 0 topo, 1 face +x (direita), 2 face +y (esquerda)
  const N = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];
  const OFF = [
    [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
    [[1, 0, 1], [1, 1, 1], [1, 1, 0], [1, 0, 0]],
    [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]
  ].map(f => f.map(([i, j, k]) => [i - j, (i + j) / 2 - k]));
  function faces(w) {
    const { col, emi, NX, NY, NZ, I, solid } = w;
    const L = [];
    for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const i = I(x, y, z); if (!col[i]) continue;
      for (let f = 0; f < 3; f++) {
        const [a, b, c] = N[f];
        if (solid(x + a, y + b, z + c)) continue;
        let ao = 0;
        if (f === 0) { for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) ao += solid(x + p, y + q, z + 1); }
        else if (f === 1) { for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ao += solid(x + 1, y + p, z + q); }
        else { for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ao += solid(x + p, y + 1, z + q); }
        L.push({ x, y, z, f, c: col[i] & 0xffffff, e: emi[i], ao, s: x + y + z, h: hash(x, y, z) });
      }
    }
    L.sort((p, q) => p.s - q.s || p.z - q.z);
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    for (const fc of L) {
      const ux = fc.x - fc.y, uy = (fc.x + fc.y) / 2 - fc.z;
      for (const [ox, oy] of OFF[fc.f]) { minx = Math.min(minx, ux + ox); maxx = Math.max(maxx, ux + ox); miny = Math.min(miny, uy + oy); maxy = Math.max(maxy, uy + oy); }
    }
    w.F = { list: L, minx, maxx, miny, maxy };
    return w.F;
  }

  const PRESETS = {
    manha: { sun: [-0.6, 0.9, 0.8], lit: [1.05, 0.97, 0.88], sh: [0.6, 0.66, 0.84], face: [1, 0.86, 0.72], lamp: 0.15, emi: 0.85 },
    meio: { sun: [-0.35, 0.6, 1.5], lit: [1.02, 1, 0.95], sh: [0.66, 0.7, 0.86], face: [1, 0.86, 0.7], lamp: 0, emi: 0.8 },
    tarde: { sun: [0.9, 0.45, 0.7], lit: [1.1, 0.9, 0.7], sh: [0.55, 0.55, 0.78], face: [1, 0.86, 0.74], lamp: 0.35, emi: 0.85 },
    noite: { sun: [-0.3, 0.6, 1.2], lit: [0.4, 0.45, 0.72], sh: [0.31, 0.35, 0.6], face: [1, 0.85, 0.7], lamp: 1, emi: 1.15 }
  };
  const LAMPS_BODEGA = [{ p: [59.5, 54.5, 28], r: 26, c: [1, 0.82, 0.5], i: 1.5 }, { p: [51, 35, 7], r: 11, c: [1, 0.78, 0.45], i: 1.4 }, { p: [51, 19, 4], r: 8, c: [1, 0.78, 0.45], i: 1 }, { p: [32.5, 49.5, 10], r: 9, c: [1, 0.8, 0.5], i: 0.9 }];
  function lightColors(w, name) {
    const { cache, F, solid, NX, NY, NZ } = w, LAMPS = w.lamps;
    if (cache[name]) return cache[name];
    const pr = PRESETS[name], L = F.list;
    const n = Math.hypot(...pr.sun), d = pr.sun.map(v => v / n);
    const out = new Float32Array(L.length * 3);
    L.forEach((fc, k) => {
      const nn = N[fc.f];
      let r = ((fc.c >> 16) & 255) / 255, g = ((fc.c >> 8) & 255) / 255, b = (fc.c & 255) / 255;
      const ff = pr.face[fc.f], ao = Math.max(0.74, 1 - 0.055 * fc.ao);
      let m;
      if (fc.e && name === 'noite') m = [pr.emi, pr.emi * 0.95, pr.emi * 0.8];
      else {
        let lit = nn[0] * d[0] + nn[1] * d[1] + nn[2] * d[2] > 0.02;
        if (lit) {
          let px = fc.x + 0.5 + nn[0] * 0.51, py = fc.y + 0.5 + nn[1] * 0.51, pz = fc.z + 0.5 + nn[2] * 0.51;
          for (let t = 0; t < 160; t++) {
            px += d[0] * 0.4; py += d[1] * 0.4; pz += d[2] * 0.4;
            if (pz >= NZ || px < 0 || py < 0 || px >= NX || py >= NY) break;
            if (solid(Math.floor(px), Math.floor(py), Math.floor(pz))) { lit = false; break; }
          }
        }
        m = (lit ? pr.lit : pr.sh).map(v => v * ff * ao);
        if (fc.e) m = m.map(v => v * pr.emi);
      }
      let lr = 0, lg = 0, lb = 0;
      if (pr.lamp) for (const lp of LAMPS) {
        const cx = fc.x + 0.5 + nn[0] * 0.5, cy = fc.y + 0.5 + nn[1] * 0.5, cz = fc.z + 0.5 + nn[2] * 0.5;
        const vx = lp.p[0] - cx, vy = lp.p[1] - cy, vz = lp.p[2] - cz, dist = Math.hypot(vx, vy, vz);
        if (dist < lp.r && vx * nn[0] + vy * nn[1] + vz * nn[2] > -0.2) {
          const k2 = (1 - dist / lp.r) ** 2 * lp.i * pr.lamp;
          lr += lp.c[0] * k2; lg += lp.c[1] * k2; lb += lp.c[2] * k2;
        }
      }
      out[k * 3] = Math.min(1, r * (m[0] + lr)); out[k * 3 + 1] = Math.min(1, g * (m[1] + lg)); out[k * 3 + 2] = Math.min(1, b * (m[2] + lb));
    });
    return (cache[name] = out);
  }

  // rasterizador por software: estilo 'pixel' (contorno seletivo) ou 'voxel' (arestas e granulação)
  function render(w, a, preset, mode, outline) {
    if (!w.F) faces(w);
    const F = w.F, C = lightColors(w, preset), L = F.list;
    const pad = mode === 'pixel' ? 2 : Math.ceil(a);
    const W = Math.ceil((F.maxx - F.minx) * a) + pad * 2, H = Math.ceil((F.maxy - F.miny) * a) + pad * 2;
    const ox = Math.round(-F.minx * a) + pad, oy = Math.round(-F.miny * a) + pad;
    const px = new Uint8ClampedArray(W * H * 4), dep = new Int16Array(W * H).fill(-1);
    const edge = mode === 'voxel' ? Math.max(0.6, a * 0.07) : 0;
    for (let k = 0; k < L.length; k++) {
      const fc = L[k], ux = fc.x - fc.y, uy = (fc.x + fc.y) / 2 - fc.z, o = OFF[fc.f];
      const xs = o.map(p => (ux + p[0]) * a + ox), ys = o.map(p => (uy + p[1]) * a + oy);
      const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(W - 1, Math.ceil(Math.max(...xs)));
      const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
      let area = 0; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; area += xs[i] * ys[j] - xs[j] * ys[i]; }
      const sg = area > 0 ? 1 : -1;
      let r = C[k * 3], g = C[k * 3 + 1], b = C[k * 3 + 2];
      if (mode === 'voxel') { const t = 1 + ((fc.h % 7) - 3) * 0.013; r *= t; g *= t; b *= t; }
      const R = r * 255, Gc = g * 255, B = b * 255;
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
        const cx = xx + 0.5, cy = yy + 0.5; let ok = true, md = 1e9;
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4, ex = xs[j] - xs[i], ey = ys[j] - ys[i];
          const e = sg * (ex * (cy - ys[i]) - ey * (cx - xs[i]));
          if (e < -1e-6) { ok = false; break; }
          if (edge) md = Math.min(md, e / Math.hypot(ex, ey));
        }
        if (!ok) continue;
        const q = yy * W + xx, m = edge && md < edge ? 0.86 : 1;
        px[q * 4] = R * m; px[q * 4 + 1] = Gc * m; px[q * 4 + 2] = B * m; px[q * 4 + 3] = 255; dep[q] = fc.s;
      }
    }
    if (mode === 'pixel' && outline) {
      const src = px.slice();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const q = y * W + x, d = dep[q]; if (d < 0) continue;
        let edgeP = false;
        for (const [p, s] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + p, Y = y + s;
          const dn = (X < 0 || Y < 0 || X >= W || Y >= H) ? -1 : dep[Y * W + X];
          if (dn < d - 4) { edgeP = true; break; }
        }
        if (edgeP) { px[q * 4] = src[q * 4] * 0.5 + 18; px[q * 4 + 1] = src[q * 4 + 1] * 0.45 + 10; px[q * 4 + 2] = src[q * 4 + 2] * 0.5 + 30; }
      }
    }
    return { W, H, data: px, dep, ox, oy };
  }

  function ramp(hex, preset) {
    const pr = PRESETS[preset || 'meio'], c = hx(hex), rgb = [(c >> 16) & 255, (c >> 8) & 255, c & 255];
    const t = (m, f) => '#' + rgb.map((v, i) => Math.min(255, Math.round(v * m[i] * f)).toString(16).padStart(2, '0')).join('');
    return [t(pr.lit, pr.face[0]), t(pr.lit, pr.face[2]), t(pr.sh, pr.face[1])];
  }


  function palm(w, cx, cy, z0, top, lean) {
    const { set, box } = w;
    for (let z = z0; z <= top; z++) {
      const ox = lean * Math.floor((z - z0) * (z - z0) / 420);
      box(cx + ox, cy, z, cx + ox + 1, cy + 1, z, z % 3 === 0 ? P.tronco2 : P.tronco);
    }
    const tx = cx + lean * Math.floor((top - z0) * (top - z0) / 420), tz = top + 1;
    box(tx, cy, tz, tx + 1, cy + 1, tz + 1, P.folha2);
    [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].forEach(([dx, dy], k) => {
      const s = dx && dy ? 0.72 : 1, L = 9 + (k % 2);
      for (let t = 1; t <= L; t++) {
        const px = Math.round(tx + 0.5 + dx * t * s), py = Math.round(cy + 0.5 + dy * t * s), pz = tz + 1 - Math.floor(t * t / 13);
        const c = t % 3 === 0 ? P.folha2 : P.folha;
        set(px, py, pz, c);
        if (t > 1 && t < 8) set(px + (dy ? 1 : 0), py + (dx ? 1 : 0), pz, c);
      }
    });
    for (const [a, b] of [[-1, 0], [2, 1], [0, 2]]) set(tx + a, cy + b, tz - 1, P.coco);
  }

  // personagens: 12 voxels de altura, cabeça de 5 (2,4 cabeças). face 'y' olha para +y, 'x' para +x
  const PEOPLE = {
    socorro: { pele: '#8d5a3b', nome: 'Dona Socorro' },
    biu: { pele: '#b07a56', nome: 'Seu Biu' },
    painho: { pele: '#5a3a28', nome: 'Painho' },
    mainha: { pele: '#7a4a32', nome: 'Mainha' }
  };
  function person(w, ox, oy, oz, who, face) {
    const sk = PEOPLE[who].pele, ink = P.tinta;
    const p = (lx, ly, lz, c) => face === 'y' ? w.set(ox + lx, oy + ly, oz + lz, c) : w.set(ox + ly, oy + 4 - lx, oz + lz, c);
    const B = (x0, y0, z0, x1, y1, z1, c) => { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) p(x, y, z, typeof c === 'function' ? c(x, y, z) : c); };
    const chinelo = { socorro: '#e86a92', biu: '#2f2f33', painho: '#2a5aa6', mainha: '#f4f4f0' }[who];
    for (const lx of [1, 3]) { B(lx, 1, 0, lx, 2, 0, chinelo); p(lx, 3, 0, sk); B(lx, 2, 1, lx, 2, 2, sk); }
    B(0, 0, 7, 4, 4, 11, sk);
    p(1, 4, 9, ink); p(3, 4, 9, ink); p(2, 4, 8, '#5a2f24');
    if (who === 'socorro') {
      const chita = (x, y, z) => { const h = hash(x * 3 + 1, y * 5 + 2, z * 7); return h % 7 === 0 ? P.amarelo : h % 7 === 1 ? P.plastico : h % 7 === 2 ? P.folha : P.chita; };
      B(0, 1, 2, 4, 3, 6, chita); B(1, 4, 3, 3, 4, 5, P.plastico);
      for (const lx of [-1, 5]) { B(lx, 2, 5, lx, 2, 6, chita); B(lx, 2, 3, lx, 2, 4, sk); }
      B(0, 0, 11, 4, 4, 11, P.cabelo); B(0, 0, 8, 4, 1, 10, P.cabelo); B(0, 2, 9, 0, 3, 10, P.cabelo); B(4, 2, 9, 4, 3, 10, P.cabelo);
      B(1, 0, 12, 3, 1, 13, P.cabelo); p(2, 4, 9, '#8a5a35'); p(0, 4, 9, '#8a5a35'); p(4, 4, 9, '#8a5a35');
    } else if (who === 'biu') {
      const camisa = (x) => x % 2 ? '#9cc7e8' : P.plastico;
      B(0, 1, 2, 4, 3, 2, '#b59a6a');
      B(0, 1, 3, 4, 3, 6, (x) => camisa(x)); B(1, 4, 3, 3, 4, 4, (x) => camisa(x)); B(2, 3, 3, 2, 4, 6, P.plastico);
      for (const lx of [-1, 5]) { B(lx, 2, 5, lx, 2, 6, camisa(lx + 2)); B(lx, 2, 3, lx, 2, 4, sk); }
      B(4, 1, 7, 5, 2, 7, (x, y) => (x + y) % 2 ? P.vermelho : P.plastico);
      B(0, 0, 8, 0, 3, 10, P.cabelo); B(4, 0, 8, 4, 3, 10, P.cabelo); B(0, 0, 8, 4, 0, 10, P.cabelo);
      B(1, 4, 8, 3, 4, 8, P.cabelo); p(2, 4, 8, P.cabelo);
    } else if (who === 'painho') {
      B(0, 1, 2, 4, 3, 2, '#4a6fa5');
      B(0, 1, 3, 4, 3, 6, (x, y, z) => z === 5 ? P.plastico : '#2f9a5a');
      for (const lx of [-1, 5]) { B(lx, 2, 6, lx, 2, 6, '#2f9a5a'); B(lx, 2, 3, lx, 2, 5, sk); }
      B(0, 0, 10, 4, 4, 11, P.azul); B(1, 5, 10, 3, 6, 10, P.azul); p(2, 4, 11, P.plastico);
      B(0, 0, 8, 4, 0, 9, '#1f1a18'); B(0, 1, 8, 0, 2, 9, '#1f1a18'); B(4, 1, 8, 4, 2, 9, '#1f1a18');
      B(1, 4, 8, 3, 4, 8, '#1f1a18'); p(2, 4, 8, '#1f1a18');
    } else {
      B(0, 1, 2, 4, 3, 3, P.amarelo); B(-1, 1, 2, 5, 3, 2, P.amarelo);
      B(0, 1, 4, 4, 3, 6, P.rosa);
      for (const lx of [-1, 5]) B(lx, 2, 3, lx, 2, 6, sk);
      const cab = '#2a1d1a';
      B(-1, -1, 8, 5, 2, 12, (x, y, z) => (x >= 0 && x <= 4 && y >= 0 && z <= 11 && y >= 1) ? sk : cab);
      B(0, 3, 11, 4, 4, 12, cab); B(-1, 3, 8, -1, 3, 11, cab); B(5, 3, 8, 5, 3, 11, cab);
      p(-1, 4, 8, P.amarelo); p(5, 4, 8, P.amarelo);
      B(1, 0, 13, 3, 1, 13, cab);
    }
    p(1, 4, 9, ink); p(3, 4, 9, ink);
    if (who !== 'socorro') { p(0, 4, 9, P.plastico); p(4, 4, 9, P.plastico); }
  }

  function orla(w) {
    const { set, box, NX, NY } = w;
    const sea = y => 63 + Math.round(1.4 * Math.sin(y / 4) + Math.sin(y / 1.7));
    // prédios: baixos na beira (gabarito), altos atrás
    const pred = [P.branco, '#e8d9c4', '#9cc7e8', P.amarelo, '#d9a3a8', P.branco, '#cfd6dc'];
    for (let y = 0, k = 0; y < NY; k++) {
      const wd = 7 + (k * 3) % 5, hgt = 9 + (k * 7) % 6, c = pred[k % pred.length], y1 = Math.min(NY - 1, y + wd - 1);
      box(0, y, 0, 5, y1, hgt, c);
      for (let z = 3; z < hgt - 1; z += 3) for (let yy = y + 1; yy < y1; yy += 3) { set(5, yy, z, '#3b5a74'); set(5, yy + 1, z, '#3b5a74'); }
      box(0, y, hgt, 5, y1, hgt, '#bdb6aa');
      y += wd;
    }
    for (let y = 0; y < NY; y++) for (let x = 6; x < NX; x++) {
      const h = hash(x, y, 0);
      if (x <= 12) set(x, y, 0, x === 9 && (y >> 2) & 1 ? P.plastico : h % 5 ? P.asfalto : P.asfalto2);
      else if (x === 13) { set(x, y, 0, P.meiofio); set(x, y, 1, P.meiofio); }
      else if (x <= 15) { set(x, y, 0, P.rejunte); set(x, y, 1, '#b8463a'); }
      else if (x <= 28) {
        // piso pintado em tons pastel, com rosa dos ventos
        const r = Math.hypot(x - 20.5, y - 32.5), ang = Math.atan2(y - 32.5, x - 20.5);
        let c;
        if (r < 6.2) c = r > 5.2 ? '#6fb8a6' : r < 1 ? '#8a7f86' : (Math.abs(((ang / (Math.PI / 8)) % 1 + 1) % 1 - 0.5) > 0.38 ? '#9a8e8a' : (r < 3 ? '#e9d8bf' : '#dcc5a6'));
        else {
          const v = Math.sin(x / 3.1 + y / 7) + Math.cos(y / 5.3 - x / 9);
          c = Math.abs(v - 0.6) < 0.09 || Math.abs(v + 0.5) < 0.09 ? '#9a8e8a' : v > 0.6 ? '#d9a3a8' : v < -0.5 ? '#a6d6c6' : '#e3cdb0';
        }
        set(x, y, 0, P.rejunte); set(x, y, 1, c);
      } else {
        const e = sea(y);
        if (x < e - 3) { const c = h % 4 === 0 ? '#e9c88a' : h % 3 === 0 ? '#efd29a' : '#f2d9a4'; set(x, y, 0, c); if (x <= 38) set(x, y, 1, c); }
        else if (x < e) set(x, y, 0, '#d7bb84');
        else if (x <= e) set(x, y, 0, '#f4fbfb');
        else {
          const ww = e + 6 + Math.round(2 * Math.sin(y / 5));
          set(x, y, 0, (x === ww && h % 3) ? '#c6f0e8' : x < e + 4 ? '#7fd8c8' : x < e + 10 ? '#3fbcb5' : '#1f97a8');
        }
      }
    }
    for (const y of [16, 48, 84]) { box(14 + 2, y, 2, 16, y, 15, P.poste); set(17, y, 15, P.poste); set(17, y, 14, P.luz, 1); }
    palm(w, 20, 98, 2, 23, 1); palm(w, 40, 1, 2, 22, 1);
    // letreiro JOÃO PESSOA com o sol (estilizado, virado para a câmera)
    box(25, 2, 2, 28, 97, 3, '#2a5aa6');
    let yc = 3;
    const L = (str) => text(str, 4, (c, z) => { for (const dy of [0, 1]) for (const dz of [0, 1]) { set(27, yc + 2 * c + dy, 4 + 2 * z + dz, P.plastico); } });
    L('JOÃO'); yc += 31;
    const cy = yc + 8, cz = 9;
    for (let y = cy - 9; y <= cy + 9; y++) for (let z = 4; z <= 18; z++) {
      const r = Math.hypot(y - cy, (z - cz) * 1.0), a = Math.atan2(z - cz, y - cy);
      if (r > 8.5 || r < 3.8 || z < 4) continue;
      const sec = Math.floor((a + Math.PI) / (Math.PI / 5));
      const c = r < 5.2 ? ['#2f9a5a', '#2a5aa6', P.vermelho][sec % 3] : [P.amarelo, '#f08a3a', P.vermelho][sec % 3];
      set(27, y, z, c); set(26, y, z, c);
    }
    yc = cy + 10; L('PESSOA');
    const ws = { set: (x, y, z, c, e) => set(x + 14, y, z, c, e), box: (x0, y0, z0, x1, y1, z1, c, e) => box(x0 + 14, y0, z0, x1 + 14, y1, z1, c, e) };
    // barraca: palhoça com balcão virado para o mar
    for (const [x, y] of [[32, 3], [42, 3], [32, 13], [42, 13]]) ws.box(x, y, 2, x, y, 11, P.madeira);
    ws.box(32, 3, 1, 42, 13, 1, P.madeira2);
    ws.box(42, 4, 2, 42, 12, 5, P.madeira); ws.box(43, 4, 5, 43, 12, 5, P.madeira2);
    for (let y = 4; y <= 12; y++) for (let z = 2; z <= 4; z++) ws.set(42, y, z, (y + z) % 3 ? P.agua : P.branco);
    for (let y = 1; y <= 15; y++) for (let x = 30; x <= 44; x++) {
      const m = Math.min(x - 30, 44 - x, y - 1, 15 - y), hh = m >> 1;
      for (let z = 12; z <= 12 + hh; z++) ws.set(x, y, z, z === 12 + hh ? ((x + y + z) % 3 ? '#c9a25a' : '#b08a45') : '#b08a45');
      if (m === 0 && (x + y) % 2) ws.set(x, y, 11, '#b08a45');
    }
    ws.set(37, 8, 11, P.luz, 1);
    for (let z = 2; z <= 4; z++) for (let y = 4; y <= 7; y++) for (let x = 33; x <= 36; x++) if (Math.hypot(x - 34.5, y - 5.5, (z - 2) * 1.4) < 2.4) ws.set(x, y, z, hash(x, y, z) % 2 ? '#5f9e3a' : '#4a8a2e');
    ws.box(33, 9, 2, 36, 12, 4, P.plastico); ws.box(33, 9, 5, 36, 12, 5, P.vermelho);
    ws.box(31, 17, 2, 31, 17, 6, P.madeira); ws.box(45, 17, 2, 45, 17, 6, P.madeira);
    ws.box(30, 17, 7, 46, 17, 13, P.amarelo);
    text('COCO', 12, (c, z) => ws.set(45 - c, 17, z, P.vermelho));
    // fileiras de guarda-sóis coloridos
    const cores = ['#2a5aa6', '#2f9a5a', P.vermelho, P.amarelo, '#3a8fd8', '#2a5aa6'];
    for (let row = 0; row < 4; row++) {
      const gx = 46 + row * 4;
      for (let gy = 4 + (row % 2) * 2; gy <= NY - 4; gy += 5) {
        if (hash(gx, gy, 9) % 5 === 0 || gy < 22) continue;
        const c = cores[(row + Math.floor(gy / 5)) % cores.length];
        box(gx, gy, 1, gx, gy, 5, P.plastico);
        for (let y = gy - 2; y <= gy + 2; y++) for (let x = gx - 2; x <= gx + 2; x++) {
          const r = Math.hypot(x - gx, y - gy); if (r > 2.3) continue;
          set(x, y, r < 1.2 ? 7 : 6, (x + y) % 3 === 0 && r > 1 ? P.plastico : c);
        }
        if (hash(gx, gy, 3) % 2) { set(gx + 1, gy + 1, 1, P.cadeira); set(gx + 1, gy + 1, 2, P.cadeira); }
      }
    }
    // catamarãs
    for (const [bx, by] of [[70, 14], [72, 50], [69, 82]]) {
      box(bx, by, 1, bx + 7, by, 1, P.plastico); box(bx, by + 3, 1, bx + 7, by + 3, 1, P.plastico);
      box(bx + 1, by, 2, bx + 6, by + 3, 2, '#e9e6dc');
      for (const [px, py] of [[bx + 2, by], [bx + 5, by], [bx + 2, by + 3], [bx + 5, by + 3]]) box(px, py, 3, px, py, 4, P.plastico);
      box(bx + 1, by, 5, bx + 6, by + 3, 5, [P.vermelho, '#3a8fd8', P.amarelo][Math.floor(by / 30)]); box(bx + 3, by + 1, 6, bx + 3, by + 1, 9, P.plastico);
    }
    person(w, 29, 39, 2, 'painho', 'x'); person(w, 58, 6, 1, 'biu', 'x'); person(w, 60, 22, 1, 'mainha', 'x');
    w.lamps = [{ p: [17.5, 16, 14], r: 14, c: [1, 0.82, 0.5], i: 1.3 }, { p: [17.5, 48, 14], r: 14, c: [1, 0.82, 0.5], i: 1.3 }, { p: [17.5, 84, 14], r: 14, c: [1, 0.82, 0.5], i: 1.3 }, { p: [51.5, 8.5, 10], r: 12, c: [1, 0.78, 0.45], i: 1.4 }, { p: [31, 52, 8], r: 16, c: [1, 0.85, 0.6], i: 0.8 }];
  }

  const SC = {};
  function scene(name) {
    if (SC[name]) return SC[name];
    let w;
    if (name === 'orla') {
      // monta com o mar em +x e transpõe: o mar fica à esquerda, onde bate o sol, e o letreiro fica na face iluminada
      const a = World(80, 100, 40); orla(a);
      w = World(100, 80, 40);
      for (let z = 0; z < 40; z++) for (let y = 0; y < 100; y++) for (let x = 0; x < 80; x++) { const i = a.I(x, y, z), j = w.I(y, x, z); w.col[j] = a.col[i]; w.emi[j] = a.emi[i]; }
      w.lamps = a.lamps.map(l => ({ ...l, p: [l.p[1], l.p[0], l.p[2]] }));
    } else { w = World(68, 64, 48); bodega(w); }
    faces(w);
    return (SC[name] = w);
  }
  function character(who, face) {
    const k = who + face; if (SC[k]) return SC[k];
    const w = World(12, 12, 16); person(w, 3, 3, 0, who, face); faces(w);
    return (SC[k] = w);
  }

  function textW(str) { let c = 0; for (const ch of str) { const g = G[ch.normalize('NFD')[0]] || G[' ']; c += g[0].length + 1; } return c - 1; }
  return { textW, scene, character, render, ramp, P, G, PRESETS, World, faces, hash, text, person };
})();
if (typeof module !== 'undefined') module.exports = VF;
