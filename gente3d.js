// Vixe, Faliu! · gente em voxel fino (10 cm), em partes que se mexem
// Cada pessoa vira: corpo (tronco + cabeça), dois braços e duas pernas, cada parte com seu pivô.
// O tres.js monta as partes e anima (andar, balançar os braços, levar caixa na cabeça, virar devagar).
// Convenção local: frente para +x, meio do corpo em y = 0, pés em z = 0. Unidade = 10 cm (metade do voxel da cena).
const G3 = (() => {
  const { World, hash, P } = VF;
  const hx = h => parseInt(h.slice(1), 16);
  const ajusta = (c, f) => { const r = Math.min(255, Math.round((c >> 16 & 255) * f)), g = Math.min(255, Math.round((c >> 8 & 255) * f)), b = Math.min(255, Math.round((c & 255) * f)); return r << 16 | g << 8 | b; };
  const hex = n => '#' + (n & 0xffffff).toString(16).padStart(6, '0');
  const tom = (h, f) => hex(ajusta(hx(h), f));
  const TINTA = '#2b2433', BRANCO = '#fbf7ee', BOCA = '#8a3340';

  // assinaturas: o objeto que conta quem a pessoa é
  // (socorro: leque e sacola de palha; biu: palito e regata; zefa: celular; luci: fone e crachá; ...)
  function construir(s) {
    const V = { corpo: new Map(), bE: new Map(), bD: new Map(), pE: new Map(), pD: new Map() };
    const put = (pt, x, y, z, c) => { if (c) V[pt].set(x + ',' + y + ',' + z, c); };
    const B = (pt, x0, y0, z0, x1, y1, z1, c) => { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(pt, x, y, z, typeof c === 'function' ? c(x, y, z) : c); };
    const pele = s.pele || '#b07a56', pS = tom(pele, 0.86), cab = s.cabelo || '#1f1a18', cabS = tom(cab, 0.78), cabL = tom(cab, 1.12);
    const blush = hex(ajusta(hx(pele), 1.12) & 0xffd8d8 | 0x281010);
    const c1 = s.c1 || '#7fd3c3', c2 = typeof s.c2 === 'string' ? s.c2 : null;
    const est = (x, y, z) => {
      const p = s.padrao;
      if (p === 'chita') { const h = hash(x * 3 + 7, y * 5 + 1, z * 7) % 11; return h === 0 ? P.amarelo : h === 1 ? BRANCO : h === 2 ? P.folha : h === 3 ? '#7fd3c3' : c1; }
      if (!c2 || p === 'lisa') return c1;
      if (p === 'listra') return (z % 2) ? c1 : c2;
      if (p === 'time') return (Math.abs(y) <= 1 || z === 13) ? c2 : c1;
      if (p === 'pontos') return ((x + y * 2 + z * 3) % 5 === 0 && (z + y) % 2 === 0) ? c2 : c1;
      return (x + z) % 3 === 0 ? c2 : c1;
    };
    const sig = s.sig || '';
    const cheio = s.corpo === 'cheinho', forte = s.corpo === 'forte';
    const larg = cheio || forte ? 5 : 4;
    const perna = s.roupa === 'vestido' ? 'nada' : (s.perna || 'bermuda');
    const cp = s.cp || '#2a5aa6';

    // ===== pernas (cada uma é uma parte) =====
    for (const [pt, ly] of [['pE', -3], ['pD', 1]]) {
      B(pt, 0, ly, 0, 3, ly + 2, 0, s.chinelo || '#2f2f33'); put(pt, 3, ly + 1, 0, tom(s.chinelo || '#2f2f33', 1.2));
      B(pt, 1, ly, 1, 2, ly + 2, 1, perna === 'calca' ? cp : pS);
      for (let z = 2; z <= 7; z++) B(pt, 1, ly, z, 2, ly + 2, z, perna === 'calca' ? cp : perna === 'bermuda' && z >= 4 ? cp : pele);
    }
    // ===== tronco =====
    const z0 = s.roupa === 'vestido' ? 5 : 8, z1 = 15;
    for (let z = z0; z <= z1; z++) {
      const saia = s.roupa === 'vestido' && z < 10 ? Math.floor((10 - z) / 2) : 0;
      const barriga = cheio && z >= 9 && z <= 13 ? (z >= 10 && z <= 12 ? 2 : 1) : 0;
      const ombro = z === z1 ? 1 : 0, peito = forte && z >= 12 ? 1 : 0;
      B('corpo', -1 - saia, -larg - saia + ombro, z, 3 + saia + barriga + peito, larg + saia - ombro, z, est);
    }
    if (s.roupa === 'regata') { B('corpo', 3, -1, 15, 3, 1, 15, pele); put('corpo', 3, 0, 14, pele); }
    else if (s.roupa !== 'vestido') { put('corpo', 3, -1, 15, tom(c1, 0.85)); put('corpo', 3, 1, 15, tom(c1, 0.85)); }
    // cintura: bermuda/calça sobe até o quadril; saia rodada
    if (perna === 'bermuda' || perna === 'calca') { B('corpo', -1, -larg, 7, 3 + (cheio ? 1 : 0), larg, 8, cp); put('corpo', 3 + (cheio ? 1 : 0), 0, 8, tom(cp, 0.7)); }
    if (perna === 'saia') for (let z = 4; z <= 8; z++) { const f = Math.floor((9 - z) / 2); B('corpo', -1 - f, -larg - f, z, 3 + f, larg + f, z, z === 4 ? tom(cp, 0.85) : cp); }
    if (s.roupa === 'avental') { B('corpo', 4 + (cheio ? 2 : 0), -3, 7, 4 + (cheio ? 2 : 0), 3, 14, c2 || '#e86a92'); B('corpo', 4, -3, 15, 4, -3, 15, c2 || '#e86a92'); B('corpo', 4, 3, 15, 4, 3, 15, c2 || '#e86a92'); put('corpo', 5 + (cheio ? 2 : 0), 1, 10, BRANCO); }
    // ===== braços =====
    const manga = s.roupa === 'regata' ? null : est;
    for (const [pt, ay] of [['bE', -larg - 2], ['bD', larg + 1]]) {
      B(pt, 0, ay, 13, 2, ay + 1, 15, manga || pele);
      B(pt, 0, ay, 8, 2, ay + 1, 12, pele); B(pt, 0, ay, 7, 2, ay + 1, 7, pS);
      if (forte) B(pt, 0, ay + (ay < 0 ? -1 : 2), 12, 2, ay + (ay < 0 ? -1 : 2), 15, manga || pele);
    }
    const mE = -larg - 2, mD = larg + 1;   // y do braço esquerdo / direito
    // ===== pescoço e cabeça =====
    B('corpo', 0, -1, 16, 2, 1, 16, pS);
    const hz0 = 17, hz1 = 26, CAB = [];
    for (let z = hz0; z <= hz1; z++) for (let y = -5; y <= 5; y++) for (let x = -3; x <= 6; x++) {
      const ey = Math.max(0, Math.abs(y) - 3), ex = Math.max(0, x < 1 ? -2 - x : x - 4), ez = Math.max(0, z < 21 ? 19 - z : z - 24);
      if (ey + ex + ez > 2 || (ey === 2 && ex >= 1) || (ex === 2 && ey >= 1) || (ez === 2 && (ex >= 1 || ey >= 1))) continue;
      put('corpo', x, y, z, z === hz0 ? pS : pele); CAB.push([x, y, z]);
    }
    put('corpo', 1, -6, 21, pele); put('corpo', 1, -6, 22, pele); put('corpo', 1, 6, 21, pele); put('corpo', 1, 6, 22, pele);
    const fio = (x, y, z) => { const h = hash(x + 40, y + 40, z); return h % 5 === 0 ? cabS : h % 7 === 0 ? cabL : cab; };
    const H = (x, y, z) => put('corpo', x, y, z, fio(x, y, z));
    const bola = (cx, cy, cz, rx, ry, rz, cor, pula) => {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 > 1) continue;
        if (pula && pula(x, y, z)) continue;
        put('corpo', x, y, z, cor ? (typeof cor === 'function' ? cor(x, y, z) : cor) : fio(x, y, z));
      }
    };
    const rosto = (x, y, z) => x >= 4 && z <= 24 && Math.abs(y) <= 4;   // não cobre a cara
    // cabelo curto de base (também por baixo de boné, rabo, trança, chuquinhas)
    const curto = () => {
      for (const [x, y, z] of CAB) if (z >= 24 || (x <= -1 && z >= 19) || (Math.abs(y) >= 5 && z >= 21 && x <= 3)) H(x, y, z);
      for (const [x, y, z] of CAB) if (z === hz1 && x <= 5) H(x, y, z + 1);
      for (let y = -4; y <= 2; y++) H(6, y, 25 - (y > 0 ? 1 : 0));   // franja de lado
    };
    const est_ = s.estilo || 'curto';
    switch (est_) {
      case 'careca':
        for (const [x, y, z] of CAB) if (z >= 19 && z <= 22 && (x <= -1 || Math.abs(y) >= 5)) H(x, y, z);
        put('corpo', 3, -1, 26, tom(pele, 1.18)); put('corpo', 4, -2, 26, tom(pele, 1.18)); break;
      case 'coque':
        for (const [x, y, z] of CAB) if (z >= 25 || (x <= 0 && z >= 19) || (Math.abs(y) >= 4 && z >= 22 && x <= 4)) H(x, y, z);
        for (const [x, y, z] of CAB) if (z === hz1 && x <= 4) H(x, y, z + 1);
        for (const [x, y, z] of CAB) if (x === -3 && z >= 20) H(x - 1, y, z);
        bola(-2, 0, 29.5, 3.2, 3.2, 2.6);
        put('corpo', 1, 0, 29, P.vermelho); put('corpo', 1, 1, 29, P.vermelho); put('corpo', 1, -1, 30, P.vermelho); break;
      case 'bone': {
        const bc = c2 || P.azul;
        for (const [x, y, z] of CAB) if (z >= 23) put('corpo', x, y, z, z === 23 ? tom(bc, 0.8) : bc);
        for (const [x, y, z] of CAB) if (z === hz1) put('corpo', x, y, z + 1, bc);
        B('corpo', 7, -4, 23, 9, 4, 23, tom(bc, 0.85)); put('corpo', 1, 0, 28, tom(bc, 1.2));
        for (const [x, y, z] of CAB) if (z >= 19 && z < 23 && (x <= -1 || Math.abs(y) >= 5)) H(x, y, z);
        break;
      }
      case 'capacete': {
        const hc = c2 || P.vermelho;
        bola(0.5, 0, 23.5, 6.4, 6.6, 5.4, (x, y, z) => z === 21 ? BRANCO : hc, (x, y, z) => z < 19 || (x >= 4 && z <= 24 && Math.abs(y) <= 4));
        B('corpo', 7, -4, 21, 7, 4, 23, '#2b3440'); break;
      }
      case 'chapeu': {
        for (const [x, y, z] of CAB) if (z >= 19 && z <= 24 && (x <= -1 || Math.abs(y) >= 5)) H(x, y, z);
        const pa = '#e8c66a', pa2 = '#c9a24c';
        for (let y = -9; y <= 9; y++) for (let x = -7; x <= 10; x++) if (((x - 1.5) / 8.6) ** 2 + (y / 8.8) ** 2 <= 1) put('corpo', x, y, 25, (x + y) % 3 === 0 ? pa2 : pa);
        for (let z = 26; z <= 29; z++) for (let y = -5; y <= 5; y++) for (let x = -4; x <= 7; x++) if (((x - 1.5) / 5.6) ** 2 + (y / 5.4) ** 2 <= 1) put('corpo', x, y, z, z === 26 ? P.vermelho : (x + y + z) % 3 === 0 ? pa2 : pa);
        break;
      }
      case 'cacheado':
        bola(-0.5, 0, 23.5, 6.6, 7.2, 5.6, (x, y, z) => { const h = hash(x, y, z + 7) % 4; return h === 0 ? cabS : h === 1 ? cabL : cab; }, rosto);
        for (const y of [-6, 6]) for (let z = 15; z <= 19; z++) put('corpo', -1, y, z, (z % 2) ? cab : cabS);
        break;
      case 'blackpower':
        bola(-0.5, 0, 26, 8, 8.4, 7.4, (x, y, z) => { const h = hash(x, y, z + 3) % 5; return h === 0 ? cabS : h === 1 ? cabL : cab; }, rosto);
        break;
      case 'chuquinhas':
        curto();
        for (const sy of [-1, 1]) { bola(-1, sy * 8, 25, 2.6, 2.4, 2.8); put('corpo', -1, sy * 6, 25, c2 || P.rosa); put('corpo', -1, sy * 6, 24, c2 || P.rosa); }
        break;
      case 'trancas':
        curto();
        for (const sy of [-1, 1]) for (let z = 10; z <= 21; z++) { const off = (z % 3 === 0) ? 1 : 0; put('corpo', -2 + off, sy * 6, z, z <= 11 ? (c2 || P.amarelo) : (z % 2 ? cab : cabS)); put('corpo', -2 + off, sy * 6 + (z % 2 ? sy : 0), z, z <= 11 ? (c2 || P.amarelo) : cab); }
        break;
      case 'rabo':
        curto();
        for (let z = 13; z <= 23; z++) { const k = (23 - z) / 10, x = -5 - Math.round(Math.sin(k * 2) * 2); B('corpo', x - 1, -1 + (z < 16 ? 0 : 0), z, x, 1 - (z < 16 ? 1 : 0), z, fio); }
        B('corpo', -5, -1, 22, -4, 1, 23, c2 || P.amarelo); break;
      case 'longo':
        curto();
        for (let z = 11; z <= 24; z++) for (let y = -5; y <= 5; y++) H(-4, y, z);
        for (const sy of [-1, 1]) for (let z = 12; z <= 22; z++) for (let x = -3; x <= 2; x++) H(x, sy * 6, z);
        for (let y = -5; y <= 5; y++) H(-5, y, 11 + Math.abs(y) % 2);
        break;
      default: curto();
    }
    // ===== rosto =====
    const olhos = (z0e) => { for (const ey of [-3, 2]) { B('corpo', 6, ey, z0e, 6, ey + 1, z0e + 2, TINTA); put('corpo', 6, ey, z0e + 2, BRANCO); } };
    olhos(20);
    if (est_ !== 'bone' && est_ !== 'capacete') for (const ey of [-3, 2]) B('corpo', 6, ey, 24, 6, ey + 1, 24, s.sobrancelha || cabS);
    put('corpo', 6, -4, 19, blush); put('corpo', 6, 4, 19, blush);
    put('corpo', 7, 0, 20, pele); put('corpo', 7, 0, 19, pS);
    const pelo = s.pelo || cab;
    if (s.rosto === 'barba') {
      for (const [x, y, z] of CAB) if (z <= 20 && x >= 1) put('corpo', x, y, z, (hash(x, y, z) % 4 === 0) ? tom(pelo, 0.8) : pelo);
      B('corpo', 7, -3, 17, 7, 3, 18, pelo); B('corpo', 7, -2, 19, 7, 2, 19, pelo);
    }
    B('corpo', 6, -1, 18, 6, 1, 18, BOCA); put('corpo', 6, -2, 19, BOCA); put('corpo', 6, 2, 19, BOCA);
    if (s.rosto === 'bigode' || sig === 'biu') { put('corpo', 6, -2, 19, pele); put('corpo', 6, 2, 19, pele); B('corpo', 7, -2, 19, 7, 2, 19, pelo); put('corpo', 7, -3, 18, pelo); put('corpo', 7, 3, 18, pelo); }
    if (s.rosto === 'cavanhaque') { B('corpo', 7, -1, 16, 7, 1, 17, pelo); put('corpo', 7, 0, 15, pelo); B('corpo', 7, -1, 19, 7, 1, 19, pelo); }
    const aros = s.extra === 'oculos' || s.aces === 'oculos';
    if (aros) {
      const oc = '#3a2a2a';
      for (const ey of [-4, 1]) { B('corpo', 7, ey, 23, 7, ey + 3, 23, oc); put('corpo', 7, ey, 22, oc); put('corpo', 7, ey + 3, 22, oc); B('corpo', 7, ey, 21, 7, ey + 3, 21, oc); }
      put('corpo', 7, 0, 22, oc); B('corpo', 2, -6, 22, 6, -6, 22, oc); B('corpo', 2, 6, 22, 6, 6, 22, oc);
    }
    if (s.aces === 'escuros') { B('corpo', 7, -4, 21, 7, 4, 22, TINTA); put('corpo', 7, -4, 22, '#5a6a8a'); put('corpo', 7, 2, 22, '#5a6a8a'); B('corpo', 2, -6, 22, 6, -6, 22, TINTA); B('corpo', 2, 6, 22, 6, 6, 22, TINTA); }
    if (s.aces === 'brinco') { put('corpo', 1, -6, 20, P.amarelo); put('corpo', 1, -6, 19, P.amarelo); put('corpo', 1, 6, 20, P.amarelo); put('corpo', 1, 6, 19, P.amarelo); }
    // ===== coisas na mão e assinaturas =====
    const sacola = (pt, palha) => {
      const ay = pt === 'bD' ? mD + 2 : mE - 3;
      if (palha) { B(pt, -1, ay, 2, 3, ay + 2, 7, (x, y, z) => (z % 2) ? '#c99a4f' : '#a87a35'); put(pt, 1, ay + 1, 8, P.folha); put(pt, 2, ay + 1, 9, P.folha); put(pt, 0, ay + 1, 8, '#e86a3a'); put(pt, 1, ay, 8, '#8a5a3a'); put(pt, 1, ay + 2, 8, '#8a5a3a'); }
      else { B(pt, 0, ay, 2, 3, ay + 2, 6, '#f4f4f0'); put(pt, 1, ay + 1, 7, '#cfd3d8'); put(pt, 1, ay + 1, 8, '#cfd3d8'); put(pt, 2, ay + 1, 5, P.vermelho); }
    };
    if (sig === 'socorro') {
      sacola('bD', true);
      const ay = mE - 1;
      for (let k = -3; k <= 3; k++) for (let r = 1; r <= 4 - Math.abs(k) * 0.5; r++) put('bE', 3 + Math.round(r * 0.3), ay + k, 8 + Math.round(r), [P.vermelho, P.amarelo, BRANCO, '#3a8fd8'][(k + 3) % 4]);
      put('bE', 3, ay, 8, '#8a5a3a');
    } else if (s.extra === 'sacola') sacola('bD', false);
    if (sig === 'biu') {
      for (let z = 9; z <= 15; z++) for (let y = -1; y <= 1; y++) { const xf = cheio && z >= 9 && z <= 13 ? (z >= 10 && z <= 12 ? 5 : 4) : 3; put('corpo', xf, y, z, BRANCO); }
      put('corpo', 7, 2, 17, '#e0c08a'); put('corpo', 8, 3, 17, '#e0c08a'); put('corpo', 9, 4, 17, '#e0c08a');
    }
    if (s.extra === 'toalha' || sig === 'biu') for (let z = 10; z <= 16; z++) for (let x = 0; x <= 4; x++) if (z === 16 || x === 4) put('corpo', x, -larg - 1 + (z === 16 ? 1 : 0), z, (z % 3 === 0) ? '#3a8fd8' : BRANCO);
    if (sig === 'zefa') { B('bE', 2, mE, 8, 3, mE + 1, 11, '#2f2f33'); B('bE', 3, mE, 9, 3, mE + 1, 10, '#7fe0f0'); }
    if (sig === 'luci') {
      for (const [x, y, z] of CAB) if (x === 1 && z >= 24) put('corpo', x, y, z + 1, '#2f2f33');
      for (const sy of [-1, 1]) B('corpo', 0, sy * 6, 20, 2, sy * 6, 23, '#2f2f33');
      B('corpo', 4 + (cheio ? 2 : 0), 1, 11, 4 + (cheio ? 2 : 0), 3, 13, BRANCO); put('corpo', 4 + (cheio ? 2 : 0), 2, 13, '#3a8fd8');
    }
    if (sig === 'reporter') { B('bD', 3, mD, 8, 3, mD, 11, '#2f2f33'); B('bD', 3, mD - 1, 12, 4, mD + 1, 13, '#9aa3ad'); put('bD', 3, mD, 10, '#3a8fd8'); }
    if (sig === 'sanfoneiro') { const fx = 4 + (cheio ? 2 : 0); B('corpo', fx, -4, 8, fx + 2, 4, 13, (x, y) => Math.abs(y) <= 1 ? ((x + y) % 2 ? P.vermelho : BRANCO) : (y < 0 ? '#c8322b' : '#2a5aa6')); B('corpo', fx + 3, -4, 10, fx + 3, -2, 12, BRANCO); }
    if (sig === 'noiva') {
      for (let z = 9; z <= 27; z++) for (let y = -6; y <= 6; y++) { const x = -4 - Math.floor((27 - z) / 6); if (Math.abs(y) <= 4 + Math.floor((27 - z) / 6) && Math.abs(y) <= 6) put('corpo', x, y, z, (y + z) % 3 ? '#fbfbf7' : '#eceae2'); }
      B('bD', 3, mD - 1, 8, 4, mD + 1, 9, P.verde || '#3f9a4c'); put('bD', 4, mD, 10, P.rosa); put('bD', 3, mD - 1, 10, BRANCO); put('bD', 4, mD + 1, 10, P.amarelo);
    }
    if (sig === 'pescador') { for (let k = 0; k <= 18; k++) put('bD', 2 + Math.round(k * 0.25), mD, 8 + k, k > 15 ? '#3a2a20' : '#8a5a3a'); }
    if (sig === 'vovo') { B('bE', 3, mE, 8, 3, mE + 1, 11, BRANCO); put('bE', 4, mE, 9, TINTA); put('bE', 4, mE + 1, 10, TINTA); }
    if (sig === 'turista') { B('corpo', 4 + (cheio ? 2 : 0), -1, 11, 4 + (cheio ? 2 : 0), 1, 12, '#2f2f33'); put('corpo', 5 + (cheio ? 2 : 0), 0, 12, '#9aa3ad'); for (let z = 13; z <= 15; z++) { put('corpo', 3 + (cheio ? 1 : 0), -2, z, '#2f2f33'); put('corpo', 3 + (cheio ? 1 : 0), 2, z, '#2f2f33'); } }
    if (sig === 'damiao') { B('bD', 3, mD - 1, 8, 3, mD + 1, 12, '#c98a4a'); B('bD', 3, mD - 1, 9, 3, mD + 1, 11, BRANCO); put('corpo', 1, 6, 23, P.amarelo); put('corpo', 0, 6, 23, P.amarelo); }

    // ===== cada parte vira um mundo voxel, com seu pivô =====
    const PIV = { corpo: [2, 0.5, 8], pE: [2, -1.5, 8], pD: [2, 2.5, 8], bE: [1.5, mE + 1, 15.5], bD: [1.5, mD + 1, 15.5] };
    const out = { partes: {}, alto: 0 };
    for (const pt in V) {
      const m = V[pt]; if (!m.size) continue;
      let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      const pts = [];
      for (const [k, c] of m) { const q = k.split(',').map(Number); pts.push([q, c]); for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], q[i]); mx[i] = Math.max(mx[i], q[i]); } }
      const w = World(mx[0] - mn[0] + 1, mx[1] - mn[1] + 1, mx[2] - mn[2] + 1);
      for (const [q, c] of pts) w.set(q[0] - mn[0], q[1] - mn[1], q[2] - mn[2], c);
      out.partes[pt] = { w, o: mn, piv: PIV[pt] };
      out.alto = Math.max(out.alto, mx[2] + 1);
    }
    return out;
  }
  const cache = {};
  function partes(s) { const k = JSON.stringify(s); return cache[k] || (cache[k] = construir(s)); }

  // um mundo só, parado, para os retratos da interface (motor antigo); dir: +x, -x, +y, -y
  const cacheM = {};
  function modelo(s, dir) {
    const k = JSON.stringify(s) + (dir || '+y');
    if (cacheM[k]) return cacheM[k];
    const f = partes(s), N = 40, NZ = Math.max(36, f.alto + 2), w = World(N, N, NZ), c0 = 20;
    const giro = { '+x': (x, y) => [x, y], '-x': (x, y) => [-x, -y], '+y': (x, y) => [-y, x], '-y': (x, y) => [y, -x] }[dir || '+y'];
    for (const pt in f.partes) {
      const p = f.partes[pt], a = p.w;
      for (let z = 0; z < a.NZ; z++) for (let y = 0; y < a.NY; y++) for (let x = 0; x < a.NX; x++) {
        const i = a.I(x, y, z); if (!a.col[i]) continue;
        const [X, Y] = giro(x + p.o[0] - 1, y + p.o[1]);
        const j = w.I(c0 + X, c0 + Y, z + p.o[2]); if (c0 + X < 0 || c0 + Y < 0 || c0 + X >= N || c0 + Y >= N) continue;
        w.col[j] = a.col[i]; w.emi[j] = a.emi[i];
      }
    }
    w.pe = [c0, c0];
    return (cacheM[k] = w);
  }

  // ===== o Caramelo: deitado de cabeça erguida; cabeça e rabo são partes (o rabo abana) =====
  function caramelo() {
    const V = { corpo: new Map(), cab: new Map(), rabo: new Map() };
    const put = (pt, x, y, z, c) => V[pt].set(x + ',' + y + ',' + z, c);
    const C1 = '#d38b3c', C2 = '#b26a28', CL = '#e9ad62', CR = '#f4e3c3';
    for (let z = 0; z <= 4; z++) for (let y = -3; y <= 3; y++) for (let x = 0; x <= 12; x++) {
      const d = (y / 3.4) ** 2 + ((z - 2) / 2.8) ** 2; if (d > 1) continue;
      put('corpo', x, y, z, z <= 1 && x > 7 ? CR : z === 4 ? CL : (hash(x, y, z) % 6 === 0 ? C2 : C1));
    }
    for (const y of [-2, 1]) { for (let x = 13; x <= 17; x++) { put('corpo', x, y, 0, C1); put('corpo', x, y + 1, 0, C1); } put('corpo', 17, y, 0, CR); put('corpo', 17, y + 1, 0, CR); }
    for (let z = 3; z <= 10; z++) for (let y = -3; y <= 3; y++) for (let x = 11; x <= 16; x++) {
      const d = (y / 3.4) ** 2 + ((x - 13.5) / 3) ** 2 + ((z - 6.5) / 3.6) ** 2; if (d > 1) continue;
      put('cab', x, y, z, z <= 4 ? CR : C1);
    }
    for (let z = 4; z <= 6; z++) for (let y = -1; y <= 1; y++) for (let x = 16; x <= 18; x++) put('cab', x, y, z, CR);
    put('cab', 18, 0, 6, TINTA); put('cab', 16, -2, 8, TINTA); put('cab', 16, 2, 8, TINTA); put('cab', 16, -2, 9, BRANCO); put('cab', 16, 2, 9, BRANCO);
    put('cab', 17, 0, 3, '#e8607a'); put('cab', 18, 0, 3, '#e8607a');
    for (const y of [-3, 3]) { put('cab', 12, y, 10, C2); put('cab', 12, y, 11, C2); put('cab', 13, y + Math.sign(y), 11, C2); put('cab', 13, y + Math.sign(y), 10, C2); }
    put('rabo', -1, 0, 3, C1); put('rabo', -2, 0, 4, C1); put('rabo', -2, 0, 5, C1); put('rabo', -1, 0, 6, CL); put('rabo', 0, 0, 6, CR);
    const PIV = { corpo: [6, 0.5, 2], cab: [12.5, 0.5, 5], rabo: [0, 0.5, 3.5] };
    const out = { partes: {}, alto: 12 };
    for (const pt in V) {
      const m = V[pt]; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; const pts = [];
      for (const [k, c] of m) { const q = k.split(',').map(Number); pts.push([q, c]); for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], q[i]); mx[i] = Math.max(mx[i], q[i]); } }
      const w = World(mx[0] - mn[0] + 1, mx[1] - mn[1] + 1, mx[2] - mn[2] + 1);
      for (const [q, c] of pts) w.set(q[0] - mn[0], q[1] - mn[1], q[2] - mn[2], c);
      out.partes[pt] = { w, o: mn, piv: PIV[pt] };
    }
    return out;
  }
  return { partes, modelo, caramelo };
})();
