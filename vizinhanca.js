// Vixe, Faliu! · a vizinhança em volta da bodega (Tambaú), em voxel de 20 cm
// Coordenadas "de fora" (as da cena da fachada, CENA.fora): a bodega ocupa x 0..67, y 0..63,
// a rua principal passa em x 58..67 e a transversal em y 56..67. O jogo (vista de dentro) usa x de fora - 6.
// Prédios do lado da câmera são cortados baixos (como a parede da frente da loja), por lado:
// 1 = atrás (-x), 2 = lado -y, 4 = do outro lado da rua (+x), 8 = do outro lado da transversal (+y).
const VIZ = (() => {
  const { World, hash, P, text } = VF;
  const X0 = -44, Y0 = -70, NX = 200, NY = 220, NZ = 44;   // o mundo começa em (X0, Y0) de fora
  const RUA = [58, 67], TRANS = [56, 67];
  const LOJA = [0, 68, -24, 64];                           // o terreno da loja: fica de fora do mundo da vizinhança

  const ladrilho = (x, y) => { const lx = ((x % 4) + 4) % 4, ly = ((y % 4) + 4) % 4; return (lx === 0 || ly === 0) ? P.rejunte : (lx === 2 && ly === 2) ? P.ladC : ((((x >> 2) + (y >> 2)) & 1) ? P.lad : P.lad2); };
  const pedra = (x, y) => { const h = hash(x, y, 9) % 6; return h === 0 ? '#cfc6b4' : h === 1 ? '#e3dccb' : '#d9d1bf'; };
  // o chão de qualquer ponto (de fora): devolve [[z, cor], ...]
  function chao(x, y) {
    const naRua = x >= RUA[0] && x <= RUA[1], naTrans = y >= TRANS[0] && y <= TRANS[1];
    if (naRua || naTrans) {
      let c = hash(x, y, 0) % 5 === 0 ? P.asfalto2 : P.asfalto;
      if (naRua && !naTrans && x === 62 && ((y >> 2) & 1)) c = P.faixa;
      if (naTrans && !naRua && y === 61 && ((x >> 2) & 1)) c = P.faixa;
      if (naTrans && !naRua && x >= 42 && x <= 54 && y >= 57 && y <= 66 && x % 3 < 2) c = P.zebra;
      if (naRua && !naTrans && y >= 69 && y <= 80 && x >= 59 && x <= 66 && y % 3 < 2) c = P.zebra;
      return [[0, c]];
    }
    // meio-fio em volta das ruas
    if (x === RUA[0] - 1 || x === RUA[1] + 1 || y === TRANS[0] - 1 || y === TRANS[1] + 1) return [[0, P.meiofio], [1, P.meiofio]];
    // calçadas (5 voxels) junto das ruas; depois, terreno de cada casa
    const calcada = (x >= RUA[0] - 6 && x <= RUA[1] + 6) || (y >= TRANS[0] - 6 && y <= TRANS[1] + 6);
    if (calcada) return [[0, P.rejunte], [1, ladrilho(x, y)]];
    return [[0, P.rejunte], [1, pedra(x, y)]];
  }

  // ===== casas =====
  const CORES = [['#f2a7bf', '#e58fab'], ['#7fd3c3', '#6cc2b2'], ['#f2c94c', '#e0b43a'], ['#a9c9ec', '#8fb4dd'], ['#f3eee2', '#e2dccd'], ['#f0a36b', '#de8b52'], ['#b9e08a', '#a2cb72']];
  function casa(w, o) {
    // o: { x0, y0, x1, y1 (de fora), h, frente: '+x'|'-x'|'+y'|'-y', cor, lado, nome, tipo }
    const { x0, y0, x1, y1 } = o, h = o.h || 18, [c1, c2] = o.cor;
    const S = (x, y, z, c, e) => w.set(x - X0, y - Y0, z, c, e);
    const fx = o.frente[1] === 'x', fpos = o.frente[0] === '+';
    const naFrente = (x, y) => fx ? x === (fpos ? x1 : x0) : y === (fpos ? y1 : y0);
    const ao = (x, y) => fx ? y : x;                         // posição ao longo da fachada
    const aoMin = fx ? y0 : x0, aoMax = fx ? y1 : x1;
    // paredes ocas
    for (let z = 2; z <= h; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x > x0 && x < x1 && y > y0 && y < y1) continue;
      let c = z === 2 ? '#2e4f7a' : z === h ? '#f3eee2' : ((x + y + z) % 9 === 0 ? c2 : c1);
      if (naFrente(x, y) && z >= 3 && z <= 7 && o.azulejo) c = ((ao(x, y) + z) % 2) ? P.azul : P.azulejoW;
      S(x, y, z, c);
    }
    // piso de dentro
    for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) S(x, y, 1, ((x + y) & 1) ? '#cbbfa8' : '#c3b69d');
    // portas e janelas na frente (e janelas nos lados)
    const L = aoMax - aoMin, porta = o.porta != null ? o.porta : aoMin + Math.floor(L * 0.3);
    const fixo = fx ? (fpos ? x1 : x0) : (fpos ? y1 : y0), fora1 = fpos ? 1 : -1;
    const F = (u, z, c, e) => fx ? S(fixo, u, z, c, e) : S(u, fixo, z, c, e);
    const F2 = (u, z, c, e) => fx ? S(fixo + fora1, u, z, c, e) : S(u, fixo + fora1, z, c, e);
    if (o.tipo === 'venda') {
      // porta de enrolar aberta, com mercadoria colorida lá dentro e toldo
      for (let u = porta; u <= porta + 9; u++) for (let z = 2; z <= 10; z++) F(u, z, (z - 2) % 3 === 0 ? P.madeira : [P.vermelho, P.amarelo, '#3a8fd8', P.plastico, '#47a35b', P.rosa][hash(u, z, 5) % 6], 1);
      for (let u = porta - 1; u <= porta + 10; u++) { F2(u, 11, (u >> 1) & 1 ? (o.toldo || P.folha) : P.plastico); }
    } else if (o.tipo === 'bar') {
      for (let u = porta; u <= porta + 7; u++) for (let z = 2; z <= 10; z++) F(u, z, z <= 5 ? (z === 5 ? P.madeira2 : P.madeira) : (u + z) % 4 === 0 ? P.amarelo : '#5a3a28', z > 5 ? 1 : 0);
      for (let u = porta - 1; u <= porta + 8; u++) for (const [dz, k] of [[11, 0], [10, 1]]) { const c = (u >> 1) & 1 ? P.vermelho : P.plastico; if (k === 0) F2(u, dz, c); else if (u % 2 === 0) F2(u, dz, c); }
    } else {
      for (let u = porta; u <= porta + 4; u++) for (let z = 2; z <= 11; z++) F(u, z, (u === porta || u === porta + 4 || z === 11) ? '#f3eee2' : (o.portaCor || '#7a4a2a'));
      F(porta + 3, 7, P.amarelo);
    }
    for (let k = 0; ; k++) {
      const u = (o.tipo ? porta + 13 : porta + 8) + k * 9; if (u + 6 > aoMax - 2) break;
      // duas de cada três janelas tem gente em casa: a luz amarela passa pelas frestas da veneziana (acende de noite)
      const acesa = hash(u, x0 * 7 + y0, 3) % 3 !== 0;
      for (let v = u; v <= u + 6; v++) for (let z = 6; z <= 12; z++) {
        const moldura = v === u || v === u + 6 || z === 6 || z === 12;
        if (moldura) F(v, z, '#f3eee2'); else if (acesa && z % 2) F(v, z, '#ffd48a', 1); else F(v, z, z % 2 ? P.veneziana : P.veneziana2);
      }
      if (o.flores) for (let v = u; v <= u + 6; v++) { F2(v, 5, '#a64a28'); F2(v, 6, hash(v, 6, 1) % 3 ? P.folha : P.rosa); }
    }
    // letreiro pintado acima da porta
    if (o.nome && VF.textW(o.nome) + 4 <= aoMax - aoMin - 2) {
      const z0 = h - 3, larg = VF.textW(o.nome), u0 = Math.max(aoMin + 2, Math.round((aoMin + aoMax) / 2 - larg / 2));
      for (let u = u0 - 2; u <= u0 + larg + 1; u++) for (let z = z0 - 6; z <= z0 + 1; z++) F(u, z, o.placa || P.amarelo);
      // a leitura segue quem olha de frente para a fachada (o desenho final é espelhado: +y vai para a esquerda)
      text(o.nome, z0, (c, z) => { const u = fx ? (fpos ? u0 + larg - 1 - c : u0 + c) : (fpos ? u0 + c : u0 + larg - 1 - c); F(u, z, o.letra || P.vermelho); });
    }
    // telhado aparente de duas águas, cumeeira paralela à fachada; beiral de 1
    const larguraT = fx ? (x1 - x0) : (y1 - y0);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const t = fx ? x - (x0 - 1) : y - (y0 - 1), m = Math.min(t, larguraT + 2 - t), zt = h + 1 + Math.floor(m / 2);
      const linha = fx ? y : x, c = m === 0 ? P.telha3 : (Math.abs(t - (larguraT + 2) / 2) < 1 ? P.cumeeira : (linha % 2 ? P.telha : P.telha2));
      S(x, y, zt, c);
      // empena (oitão) fechando os lados
      const naEmpena = fx ? (y === y0 || y === y1) : (x === x0 || x === x1);
      if (naEmpena && m > 0) for (let z = h + 1; z < zt; z++) S(x, y, z, c1);
    }
    o.caixa = [x0 - 1, y0 - 1, x1 + 1, y1 + 1]; o.topo = h + 2 + Math.ceil(larguraT / 4);
  }
  function muro(w, x0, y0, x1, y1, h, cor) { for (let z = 2; z <= h; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) w.set(x - X0, y - Y0, z, z === h ? '#f3eee2' : cor); }
  function coqueiro(w, x, y, alto, lean) {
    const S = (a, b, z, c) => w.set(a - X0, b - Y0, z, c);
    for (let z = 2; z <= alto; z++) { const ox = lean * Math.floor((z - 2) * (z - 2) / 420); S(x + ox, y, z, z % 3 ? P.tronco : P.tronco2); S(x + ox + 1, y, z, P.tronco); S(x + ox, y + 1, z, P.tronco); S(x + ox + 1, y + 1, z, z % 3 ? P.tronco : P.tronco2); }
    const tx = x + lean * Math.floor((alto - 2) * (alto - 2) / 420), tz = alto + 1;
    S(tx, y, tz, P.folha2); S(tx + 1, y + 1, tz, P.folha2);
    [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].forEach(([dx, dy], k) => {
      const s = dx && dy ? 0.72 : 1, L = 9 + (k % 2);
      for (let t = 1; t <= L; t++) {
        const px = Math.round(tx + 0.5 + dx * t * s), py = Math.round(y + 0.5 + dy * t * s), pz = tz + 1 - Math.floor(t * t / 13), c = t % 3 === 0 ? P.folha2 : P.folha;
        S(px, py, pz, c); if (t > 1 && t < 8) S(px + (dy ? 1 : 0), py + (dx ? 1 : 0), pz, c);
      }
    });
    for (const [a, b] of [[-1, 0], [2, 1], [0, 2]]) S(tx + a, y + b, tz - 1, P.coco);
  }
  function arvore(w, x, y, r) {
    const S = (a, b, z, c) => w.set(a - X0, b - Y0, z, c);
    for (let z = 2; z <= 8; z++) { S(x, y, z, P.tronco); S(x + 1, y, z, P.tronco2); }
    for (let z = 8; z <= 8 + 2 * r; z++) for (let b = y - r; b <= y + r + 1; b++) for (let a = x - r; a <= x + r + 1; a++) {
      const d = ((a - x - 0.5) / (r + 0.5)) ** 2 + ((b - y - 0.5) / (r + 0.5)) ** 2 + ((z - 8 - r) / (r + 0.3)) ** 2;
      if (d <= 1) S(a, b, z, hash(a, b, z) % 5 === 0 ? '#2f7d3d' : hash(a, b, z) % 7 === 0 ? '#e86a92' : '#3f9a4c');
    }
  }
  function mesaBar(w, x, y, cor) {
    const S = (a, b, z, c) => w.set(a - X0, b - Y0, z, c);
    for (const [a, b] of [[0, 0], [2, 0], [0, 2], [2, 2]]) for (let z = 2; z <= 4; z++) S(x + a, y + b, z, cor);
    for (let a = 0; a <= 2; a++) for (let b = 0; b <= 2; b++) S(x + a, y + b, 5, cor);
    S(x + 1, y + 1, 6, '#3a8f4a'); S(x + 1, y + 1, 7, '#3a8f4a'); S(x + 1, y + 1, 8, P.amarelo);   // garrafa
    for (const [a, b] of [[-2, 1], [4, 1]]) { for (let z = 2; z <= 3; z++) S(x + a, y + b, z, cor); S(x + a, y + b, 4, cor); S(x + a + (a < 0 ? -1 : 1), y + b, 5, cor); S(x + a + (a < 0 ? -1 : 1), y + b, 6, cor); }
  }
  function poste(w, x, y, dir) {
    const S = (a, b, z, c, e) => w.set(a - X0, b - Y0, z, c, e);
    for (let z = 2; z <= 28; z++) S(x, y, z, P.poste);
    for (let k = 1; k <= 3; k++) S(x + dir[0] * k, y + dir[1] * k, 28, P.poste);
    S(x + dir[0] * 3, y + dir[1] * 3, 27, P.luz, 1);
  }

  let MUNDO = null;
  // a loja de dentro cresceu (CENA.FX para a frente, CENA.FY para o lado): a vizinhança abre espaço
  // copiando uma coluna de calçada (x = SX - 1) e uma linha (y = SY - 1), e empurra o resto
  const SX = 54, SY = 52, ESTICA = {};
  const mxF = (x, dx) => x >= SX ? x + dx : x, myF = (y, dy) => y >= SY ? y + dy : y;
  function mundo(dx = 0, dy = 0) {
    if (!dx && !dy) return base();
    const k = dx + ',' + dy; if (ESTICA[k]) return ESTICA[k];
    const b = base(), w = World(NX + dx, NY + dy, NZ), sxi = SX - X0, syi = SY - Y0;
    for (let z = 0; z < NZ; z++) for (let y = 0; y < NY + dy; y++) {
      const yo = y < syi ? y : y < syi + dy ? syi - 1 : y - dy;
      for (let x = 0; x < NX + dx; x++) {
        const xo = x < sxi ? x : x < sxi + dx ? sxi - 1 : x - dx, i = b.I(xo, yo, z);
        if (!b.col[i]) continue;
        const j = w.I(x, y, z); w.col[j] = b.col[i]; w.emi[j] = b.emi[i];
      }
    }
    const casas = b.casas.map(o => ({ ...o, caixa: [mxF(o.caixa[0], dx), myF(o.caixa[1], dy), mxF(o.caixa[2], dx), myF(o.caixa[3], dy)] }));
    corte(w, casas, [4, -22, 50 + dx, 48 + dy]);
    w.lamps = b.lamps.map(l => { const X = l.p[0] + X0, Y = l.p[1] + Y0; return { ...l, p: [mxF(X, dx) - X0, myF(Y, dy) - Y0, l.p[2]] }; });
    return (ESTICA[k] = w);
  }
  function corte(w, casas, FOCO) {
    w.casas = casas;
    w.ladoFn = (x, y, z) => {
      if (z < 4) return 0;
      const X = x + X0, Y = y + Y0;
      for (let i = 0; i < casas.length; i++) { const b = casas[i].caixa; if (X >= b[0] && X <= b[2] && Y >= b[1] && Y <= b[3]) return 16 + i; }
      return 0;
    };
    w.corteFn = (i, az) => {
      const o = casas[i], b = o.caixa, ca = Math.cos(az), sa = Math.sin(az);
      const proj = r => { let u0 = 1e9, u1 = -1e9, d0 = 1e9, d1 = -1e9; for (const x of [r[0], r[2]]) for (const y of [r[1], r[3]]) { const u = -sa * x + ca * y, d = ca * x + sa * y; u0 = Math.min(u0, u); u1 = Math.max(u1, u); d0 = Math.min(d0, d); d1 = Math.max(d1, d); } return [u0, u1, d0, d1]; };
      const B = proj(b), F = proj(FOCO);
      if (B[1] < F[0] + 2 || B[0] > F[1] - 2) return false;
      if (B[2] < (F[2] + F[3]) / 2) return false;
      return B[2] * 0.5 - o.topo * 0.866 < F[3] * 0.5;
    };
  }
  function base() {
    if (MUNDO) return MUNDO;
    const w = World(NX, NY, NZ);
    for (let y = Y0; y < Y0 + NY; y++) for (let x = X0; x < X0 + NX; x++) {
      if (x >= LOJA[0] && x < LOJA[1] && y >= LOJA[2] && y < LOJA[3]) continue;
      for (const [z, c] of chao(x, y)) w.set(x - X0, y - Y0, z, c);
    }
    const C = CORES, casas = [];
    const add = o => { casa(w, o); casas.push(o); };
    // nosso lado da rua, para -y (casas viradas para a rua principal, +x)
    add({ x0: 8, y0: -60, x1: 50, y1: -30, h: 17, frente: '+x', cor: C[0], lado: 2, flores: true });
    add({ x0: 8, y0: -100, x1: 50, y1: -66, h: 19, frente: '+x', cor: C[3], lado: 2, azulejo: true });
    muro(w, 8, -28, 50, -27, 6, C[4][0]);
    // atrás da bodega (fundos de casas da rua de trás)
    add({ x0: -38, y0: -60, x1: -6, y1: -32, h: 16, frente: '-x', cor: C[6], lado: 1 });
    add({ x0: -38, y0: -26, x1: -6, y1: 8, h: 18, frente: '-x', cor: C[5], lado: 1 });
    add({ x0: -38, y0: 14, x1: -6, y1: 48, h: 16, frente: '-x', cor: C[1], lado: 1 });
    arvore(w, -2, -14, 3); arvore(w, -3, 30, 3);
    // depois da transversal, do nosso lado: o Mercadinho Deus É Fiel, de Dona Socorro
    add({ x0: 10, y0: 76, x1: 50, y1: 110, h: 20, frente: '+x', cor: [ '#f2c94c', '#e0b43a'], lado: 8, tipo: 'venda', nome: 'DEUS É FIEL', placa: '#f3eee2', letra: '#2f735c', toldo: '#3f9a4c', porta: 84 });
    add({ x0: 10, y0: 116, x1: 50, y1: 146, h: 17, frente: '+x', cor: C[0], lado: 8, flores: true });
    add({ x0: -38, y0: 76, x1: 4, y1: 110, h: 16, frente: '+y', cor: C[3], lado: 9 });
    // do outro lado da rua principal: casas viradas para nós (-x) e o Bar do Biu bem em frente
    add({ x0: 76, y0: -64, x1: 110, y1: -34, h: 17, frente: '-x', cor: C[1], lado: 4, flores: true });
    add({ x0: 76, y0: -28, x1: 110, y1: 4, h: 19, frente: '-x', cor: C[0], lado: 4, azulejo: true });
    add({ x0: 78, y0: 10, x1: 112, y1: 48, h: 17, frente: '-x', cor: ['#3f8f73', '#2f735c'], lado: 4, tipo: 'bar', nome: 'BAR DO BIU', placa: '#f3eee2', letra: '#c8322b', porta: 22 });
    add({ x0: 116, y0: -40, x1: 150, y1: 40, h: 15, frente: '-x', cor: C[5], lado: 4 });
    // mesas de plástico do Bar do Biu na calçada (não são cortadas)
    mesaBar(w, 70, 18, P.amarelo); mesaBar(w, 70, 30, '#c8322b'); mesaBar(w, 70, 40, P.amarelo);
    // a esquina do outro lado das duas ruas: pracinha com coqueiros, bancos e um orelhão
    for (let y = 73; y <= 140; y++) for (let x = 73; x <= 150; x++) w.set(x - X0, y - Y0, 1, ((x + y) % 7 === 0) ? '#cfe3a0' : (hash(x, y, 4) % 4 ? '#8ccf6a' : '#7fc25e'));
    for (let y = 73; y <= 140; y++) for (let x = 73; x <= 150; x++) if (Math.abs(x - y - 0) <= 1 || (y >= 100 && y <= 102)) w.set(x - X0, y - Y0, 1, pedra(x, y));
    for (const [cx, cy, al, le] of [[84, 84, 30, 1], [110, 92, 34, -1], [96, 120, 28, 1], [130, 110, 32, 1]]) { coqueiro(w, cx, cy, al, le); casas.push({ caixa: [cx - 12, cy - 11, cx + 14, cy + 12], topo: al + 3 }); }
    for (const [bx, by] of [[90, 104], [118, 98]]) { for (let a = 0; a <= 6; a++) { w.set(bx + a - X0, by - Y0, 4, P.madeira2); w.set(bx + a - X0, by + 1 - Y0, 4, P.madeira); } for (const a of [0, 6]) for (let z = 2; z <= 3; z++) w.set(bx + a - X0, by - Y0, z, P.poste); }
    for (let z = 2; z <= 8; z++) w.set(76 - X0, 76 - Y0, z, P.poste); for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3; b++) w.set(75 + a - X0, 75 + b - Y0, 9 + (a === 0 || a === 3 || b === 0 || b === 3 ? 0 : 1), '#f2a030');
    // postes
    poste(w, 69, -20, [-1, 0]); poste(w, 69, 52, [-1, 0]); poste(w, 56, -50, [1, 0]); poste(w, 56, 90, [1, 0]); poste(w, 30, 70, [0, -1]);
    // carros estacionados
    const carro = (x, y, cor) => { const S = (a, b, z, c) => w.set(a - X0, b - Y0, z, c); for (let a = 0; a <= 7; a++) for (let b = 0; b <= 15; b++) for (let z = 1; z <= 5; z++) { const cab = b >= 4 && b <= 11; if (z >= 4 && !cab) continue; S(x + a, y + b, z, z === 1 ? (b === 2 || b === 13 ? '#2f2f33' : null) : z >= 4 ? (a === 0 || a === 7 ? '#cfe8ef' : cor) : cor); }
      for (const b of [2, 13]) for (const a of [0, 7]) { S(x + a, y + b, 1, '#2f2f33'); S(x + a, y + b, 2, '#2f2f33'); } };
    carro(59, -48, '#e8473a'); carro(59, 88, '#3a8fd8');
    // corte: cada casa (e coqueiro) é um grupo próprio (lado 16 + índice). Some só quando fica na frente da loja
    // para a câmera de agora (corteFn); o chão e o pé das paredes (z < 4) ficam sempre.
    corte(w, casas, [4, -22, 50, 48]);
    w.lamps = [[69, -20], [69, 52], [56, -50], [56, 90], [30, 70]].map(([x, y], i) => ({ p: [x - X0 + (i < 2 ? -3 : i < 4 ? 3 : 0), y - Y0 + (i === 4 ? -3 : 0), 27], r: 22, c: [1, 0.82, 0.5], i: 1 }));
    MUNDO = w; return w;
  }
  // remendos de chão em volta da loja (o que a cena da loja não cobre); modo 'dentro' cobre também a esquina
  const REM = {};
  function remendo(modo, dx = 0, dy = 0) {
    const k = modo + dx + ',' + dy; if (REM[k]) return REM[k];
    const w = World(LOJA[1] + dx - LOJA[0], LOJA[3] + dy - LOJA[2], 3);
    const vx = x => x < SX ? x : x < SX + dx ? SX - 1 : x - dx, vy = y => y < SY ? y : y < SY + dy ? SY - 1 : y - dy;
    for (let y = LOJA[2]; y < LOJA[3] + dy; y++) for (let x = LOJA[0]; x < LOJA[1] + dx; x++) {
      const a = y < 0 && (x < 6 || x >= 66 + dx || y < -22);
      const b = modo === 'dentro' && y >= 0 && (x < 6 || x >= 66 + dx || y >= 52 + dy);
      if (!a && !b) continue;
      for (const [z, c] of chao(vx(x), vy(y))) w.set(x - LOJA[0], y - LOJA[2], z, c);
    }
    return (REM[k] = w);
  }
  // ===== a orla em volta da barraca (Cabo Branco): avenida, calçadão, areia, mar, barracas vizinhas =====
  // Mesmas coordenadas "de fora" (jogo = fora - 6). A barraca de dentro ocupa x 6..77, y 0..61 de fora; o mar fica atrás dela (-x).
  let ORLA = null;
  function orla() {
    if (ORLA) return ORLA;
    const w = World(NX + 20, NY + 20, NZ), OX = X0 - 20, OYo = Y0 - 10;
    const S = (x, y, z, c, e) => w.set(x - OX, y - OYo, z, c, e);
    const B = (x0, y0, z0, x1, y1, z1, c, e) => { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) S(x, y, z, c, e); };
    const AREIA = ['#ecd9a8', '#e6d09a', '#f0dfb2'], MOLHADA = ['#d6bd86', '#cdb27a'];
    const AV = [71, 84], MAR = -14;
    const naLoja = (x, y) => x >= 6 && x < 78 && y >= 0 && y < 62;
    for (let y = OYo; y < OYo + NY + 20; y++) for (let x = OX; x < OX + NX + 20; x++) {
      if (naLoja(x, y)) continue;
      if (x < MAR) {
        const h = hash(x, y, 3) % 7, d = MAR - x;
        S(x, y, 0, d <= 1 || (d === 2 && h < 3) ? '#f4fbfb' : d < 6 ? (h === 0 ? '#8fdfe0' : '#59c3cf') : (h === 0 ? '#59c3cf' : '#2f9fbf'));
        continue;
      }
      if (x >= AV[0] && x <= AV[1]) {
        let c = hash(x, y, 0) % 5 === 0 ? P.asfalto2 : P.asfalto;
        if ((x === 74 || x === 81) && ((y >> 2) & 1)) c = P.faixa;
        if (y >= -30 && y <= -22 && x % 3 < 2) c = P.zebra;
        S(x, y, 0, c); continue;
      }
      S(x, y, 0, AREIA[1]);
      if (x === 70 || x === AV[1] + 1) { S(x, y, 1, P.meiofio); continue; }
      if (x > AV[1] + 1 && x <= AV[1] + 7) { S(x, y, 1, ladrilho(x, y)); continue; }
      if (x > AV[1] + 7) { S(x, y, 1, pedra(x, y)); continue; }
      if (x >= 64) { const lx = x - 64, ly = ((y % 6) + 6) % 6; S(x, y, 1, ly === 0 ? '#d9ccb6' : (lx + ly) % 6 < 3 ? '#f4c6d2' : '#f3eee2'); continue; }
      const h = hash(x, y, 2) % 3; S(x, y, 1, x < MAR + 5 ? MOLHADA[h % 2] : AREIA[h]);
    }
    const casas = [];
    // ---- coisas da orla ----
    const coq = (x, y, alto, le) => { const o = { x, y }; coqueiro({ set: (a, b, z, c) => S(a + X0, b + Y0, z, c) }, x, y, alto, le); casas.push({ caixa: [x - 10, y - 10, x + 11, y + 11], topo: alto + 3, baixa: true }); };
    function guardaSol(x, y, c1, c2) {
      B(x, y, 2, x, y, 11, P.plastico);
      for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const d = Math.hypot(a, b); if (d < 5.3) S(x + a, y + b, d < 2.5 ? 13 : d < 4 ? 12 : 11, Math.floor(Math.atan2(b, a) / (Math.PI / 4) + 8) % 2 ? c1 : c2); }
      for (const [dx, cor] of [[-3, '#2a5aa6'], [3, P.amarelo]]) { B(x + dx - 1, y + 2, 2, x + dx + 1, y + 5, 2, cor); B(x + dx - 1, y + 5, 3, x + dx + 1, y + 5, 5, cor); }
    }
    function jangada(x, y, vela) {
      // casco de madeira comprido (ao longo de x, proa para o mar), mastro e vela triangular
      for (let a = 0; a <= 16; a++) { const lw = a < 3 ? 1 : 2; B(x + a, y - lw, 1, x + a, y + lw, 2, a % 4 === 0 ? '#7a4a2a' : '#a8693c'); }
      B(x + 4, y - 2, 3, x + 13, y + 2, 3, '#c98a4a');
      B(x + 9, y, 3, x + 9, y, 22, '#5a3a28');
      for (let z = 5; z <= 21; z++) { const larg = Math.floor((22 - z) * 0.55); for (let a = 1; a <= larg; a++) S(x + 9 - a, y, z, (z % 6 === 0) ? vela : '#f3eee2'); }
      S(x + 2, y, 3, P.vermelho); S(x + 1, y, 3, P.amarelo);
    }
    function catamara(x, y, vela) {
      for (const dy of [-4, 4]) B(x, y + dy - 1, 1, x + 20, y + dy + 1, 2, '#f3eee2');
      B(x + 4, y - 4, 3, x + 18, y + 4, 3, '#c98a4a'); B(x + 6, y - 3, 4, x + 12, y + 3, 6, P.plastico); B(x + 6, y - 3, 7, x + 12, y + 3, 7, '#3a8fd8');
      B(x + 14, y, 4, x + 14, y, 26, '#9aa3ad');
      for (let z = 8; z <= 25; z++) { const larg = Math.floor((26 - z) * 0.5); for (let a = 1; a <= larg; a++) S(x + 14 - a, y, z, z % 5 < 2 ? vela : '#f3eee2'); }
    }
    function barraca(x0, y0, nome, cor) {
      // barraca vizinha: deck, guarda-corpo, esteios, palha, balcão e letreiro
      const x1 = x0 + 30, y1 = y0 + 34;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) S(x, y, 1, y % 3 === 0 ? '#9a6236' : '#c98a4a');
      for (let z = 2; z <= 4; z++) { for (let y = y0; y <= y1; y++) { S(x0, y, z, '#9a6236'); if (y < y0 + 13 || y > y0 + 21) S(x1, y, z, '#9a6236'); } for (let x = x0; x <= x1; x++) { S(x, y0, z, '#9a6236'); S(x, y1, z, '#9a6236'); } }
      for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) B(x, y, 2, x, y, 17, '#7a4a2a');
      for (let y = y0 - 2; y <= y1 + 2; y++) for (let x = x0 - 2; x <= x1 + 2; x++) { const m = Math.min(x - x0 + 2, x1 + 2 - x, y - y0 + 2, y1 + 2 - y); S(x, y, 18 + Math.min(4, Math.floor(m / 3)), (x + y) % 2 ? '#d9b85c' : '#b8933a'); }
      B(x1 - 9, y0 + 3, 2, x1 - 7, y0 + 31, 7, cor); B(x1 - 10, y0 + 3, 8, x1 - 6, y0 + 31, 8, '#c98a4a');
      B(x0 + 3, y0 + 3, 2, x0 + 6, y0 + 8, 9, '#f4f4f0'); B(x0 + 7, y0 + 3, 2, x0 + 7, y0 + 8, 9, '#3a8fd8');
      for (const [a, b] of [[12, 7], [12, 26], [20, 16]]) { B(x0 + a, y0 + b, 2, x0 + a, y0 + b, 5, P.plastico); B(x0 + a - 2, y0 + b - 2, 6, x0 + a + 2, y0 + b + 2, 6, P.plastico); }
      const larg = VF.textW(nome), u0 = Math.round((y0 + y1) / 2 - larg / 2);
      if (larg + 4 > y1 - y0 - 2) return;   // nome que não cabe na fachada fica de fora
      B(x1 + 1, u0 - 2, 10, x1 + 1, u0 + larg + 1, 17, '#f3eee2');
      text(nome, 16, (c, z) => S(x1 + 1, u0 + larg - 1 - c, z, cor));
      casas.push({ caixa: [x0 - 2, y0 - 2, x1 + 2, y1 + 2], topo: 24 });
    }
    function queijoCoalho(x, y) {
      // carrinho de queijo coalho na brasa: rodas, caixa, grelha com brasa e espetos
      B(x, y, 2, x + 6, y + 3, 6, '#3a8fd8'); B(x, y, 7, x + 6, y + 3, 7, '#9aa3ad');
      for (const [a, b] of [[1, -1], [5, -1], [1, 4], [5, 4]]) B(x + a, y + b, 1, x + a, y + b, 2, '#2b2433');
      for (let a = 1; a <= 5; a++) S(x + a, y + 1, 8, '#ff7a3a', 1), S(x + a, y + 2, 8, '#ff5a2a', 1);
      for (let a = 1; a <= 5; a += 2) { S(x + a, y + 1, 9, '#f2d88a'); S(x + a, y + 2, 9, '#f2d88a'); S(x + a, y + 3, 9, '#c98a4a'); }
      B(x + 7, y + 1, 2, x + 7, y + 1, 14, '#9aa3ad'); for (let a = 2; a <= 12; a++) S(x + 7, y + 1 + (a > 7 ? 1 : 0), 14 + (a < 4 ? 1 : 0), a % 2 ? P.vermelho : P.plastico);
      for (let z = 10; z <= 13; z++) S(x + 3 + (z % 2), y + 2, z, '#e9e6dc');
    }
    function redes(x, y) {
      // vendedor de redes: varal de madeira com redes coloridas penduradas
      B(x, y, 2, x, y, 14, '#7a4a2a'); B(x, y + 24, 2, x, y + 24, 14, '#7a4a2a'); B(x, y, 15, x, y + 24, 15, '#7a4a2a');
      const cs = [[P.vermelho, P.amarelo], ['#3a8fd8', P.plastico], ['#47a35b', P.amarelo], [P.rosa, '#3a8fd8']];
      cs.forEach(([c1, c2], k) => { const y0 = y + 1 + k * 6; for (let a = 0; a <= 4; a++) for (let z = 4; z <= 14; z++) if (z > 4 + Math.abs(a - 2)) S(x + (z < 9 ? 1 : 0), y0 + a, z, (z + k) % 3 === 0 ? c2 : c1); });
    }
    function banco(x, y) { B(x, y, 2, x + 1, y, 3, '#cfc6b4'); B(x, y + 5, 2, x + 1, y + 5, 3, '#cfc6b4'); B(x, y, 4, x + 1, y + 5, 4, '#e3dccb'); }
    function letreiro(x, y, frase) {
      // letras grandes coloridas, como as dos letreiros de cidade na orla, viradas para a avenida
      const cores = [P.vermelho, '#f2a030', P.amarelo, '#47a35b', '#3a8fd8', '#8f5bd0', P.rosa];
      const larg = VF.textW(frase); let k = 0, ult = -1;
      B(x - 1, y - 2, 2, x + 2, y + larg + 1, 2, '#f3eee2');
      text(frase, 10, (c, z) => { if (c !== ult) { ult = c; } const cor = cores[Math.floor(c / 6) % cores.length]; S(x, y + larg - 1 - c, z - 2, cor); S(x + 1, y + larg - 1 - c, z - 2, cor); });
      // o sol por cima
      for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (Math.hypot(a, b) < 4.4) S(x, y + larg + 6 + a, 12 + b, Math.hypot(a, b) < 3 ? P.amarelo : '#f2a030');
    }
    // areia: guarda-sóis, jangadas, carrinho de queijo coalho, redes, barracas vizinhas
    barraca(10, -70, 'MARESIA', '#3a8fd8'); barraca(14, 84, 'COQUEIRO', '#47a35b');
    const cores = [[P.vermelho, P.plastico], ['#3a8fd8', P.amarelo], ['#47a35b', P.plastico], [P.rosa, P.amarelo], ['#f2a030', '#3a8fd8']];
    [[-4, -10], [-6, 14], [-4, 40], [-6, 62], [20, -14], [40, -10], [30, 70], [52, 72], [-4, -76], [-4, 100], [54, -16], [44, 120], [-2, 130]].forEach(([x, y], i) => guardaSol(x, y, ...cores[i % cores.length]));
    jangada(-12, 28, P.vermelho); jangada(-12, -28, '#3a8fd8'); jangada(-14, 110, '#47a35b');
    catamara(-52, 8, '#e86a92'); catamara(-64, 72, '#f2a030'); catamara(-48, -60, '#3a8fd8');
    queijoCoalho(56, -8); queijoCoalho(54, 66);
    redes(58, -40); redes(58, 100);
    // calçadão: coqueiros, bancos, postes e o letreiro
    for (const y of [-70, -48, 70, 92, 114, 136]) coq(62, y, 24 + (y % 3), y % 2 ? 1 : -1);
    for (const y of [-30, 76, 120]) banco(66, y);
    for (const y of [-56, 74, 128]) poste({ set: (a, b, z, c, e) => S(a + X0, b + Y0, z, c, e) }, 69, y, [-1, 0]);
    letreiro(62, -106, 'JOÃO PESSOA');
    // do outro lado da avenida: prédios baixos (gabarito da orla), tapiocaria, sorveteria e pousada
    const add = o => { casa({ set: (a, b, z, c, e) => S(a + X0, b + Y0, z, c, e) }, o); casas.push(o); };
    add({ x0: 94, y0: -96, x1: 128, y1: -60, h: 26, frente: '-x', cor: ['#a9c9ec', '#8fb4dd'], lado: 4, flores: true });
    add({ x0: 94, y0: -56, x1: 126, y1: -22, h: 18, frente: '-x', cor: ['#f2c94c', '#e0b43a'], lado: 4, tipo: 'venda', nome: 'TAPIOCA', placa: '#f3eee2', letra: '#c8322b', toldo: '#e86a92', porta: -40 });
    add({ x0: 94, y0: -16, x1: 130, y1: 22, h: 30, frente: '-x', cor: ['#f3eee2', '#e2dccd'], lado: 4, azulejo: true, nome: 'POUSADA', placa: '#3a8fd8', letra: '#f3eee2' });
    add({ x0: 94, y0: 28, x1: 124, y1: 58, h: 18, frente: '-x', cor: ['#f2a7bf', '#e58fab'], lado: 4, tipo: 'venda', nome: 'PICOLÉ', placa: '#f3eee2', letra: '#3a8fd8', toldo: '#3a8fd8', porta: 40 });
    add({ x0: 94, y0: 64, x1: 128, y1: 100, h: 24, frente: '-x', cor: ['#7fd3c3', '#6cc2b2'], lado: 4, flores: true });
    add({ x0: 94, y0: 106, x1: 126, y1: 140, h: 20, frente: '-x', cor: ['#f0a36b', '#de8b52'], lado: 4 });
    // carros na avenida
    const carro = (x, y, cor) => { for (let a = 0; a <= 7; a++) for (let b = 0; b <= 15; b++) for (let z = 1; z <= 5; z++) { const cab = b >= 4 && b <= 11; if (z >= 4 && !cab) continue; S(x + a, y + b, z, z === 5 ? cor : z === 4 ? '#bfe3f2' : cor); } for (const b of [2, 13]) for (const a of [0, 7]) { S(x + a, y + b, 1, '#2f2f33'); S(x + a, y + b, 2, '#2f2f33'); } };
    carro(76, -70, '#f2c230'); carro(76, 96, '#3a8fd8'); carro(73, 130, '#e8473a');
    corte(w, casas, [10, 0, 70, 56]);
    // corte() conta a partir da origem do mundo da vizinhança: este começa em outro ponto
    w.ladoFn = (x, y, z) => {
      if (z < 4) return 0;
      const X = x + OX, Y = y + OYo;
      for (let i = 0; i < casas.length; i++) { const b = casas[i].caixa; if (X >= b[0] && X <= b[2] && Y >= b[1] && Y <= b[3]) return 16 + i; }
      return 0;
    };
    w.lamps = [[69, -56], [69, 74], [69, 128]].map(([x, y]) => ({ p: [x - 3 - OX, y - OYo, 27], r: 22, c: [1, 0.82, 0.5], i: 1 }));
    w.X0 = OX; w.Y0 = OYo;
    return (ORLA = w);
  }
  return { mundo, remendo, orla, X0, Y0, LOJA };
})();
