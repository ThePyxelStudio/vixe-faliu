// Vixe, Faliu! · o bairro em voxel: de Tambaú ao Cabo Branco, com a orla, o Busto de Tamandaré e o farol
// x cresce para o mar (leste), y cresce para o sul (Cabo Branco)
const MAPA = (() => {
  const { World, faces, hash, P } = VF;
  const NX = 104, NY = 84, NZ = 22;
  const costa = y => Math.round(74 + 3 * Math.sin(y / 11) + (y > 62 ? (y - 62) * 0.45 : 0));
  const FACH = ['#7fd3c3', '#f2a7bf', '#f6d97a', '#9cc3e8', '#f3eee2', '#e88a3a', '#b9e0a5'];
  const ruaX = x => x % 14 === 0 || x % 14 === 1;
  const ruaY = y => y % 12 === 0 || y % 12 === 1;
  // lugares do mapa (coordenadas de voxel do topo de cada um, para os pinos)
  const LUG = {
    loja: [31, 28, 9], radio: [18, 8, 18], quadrilha: [48, 44, 8], atacarejo: [6, 66, 9],
    parceiros: [44, 18, 9], orla: [0, 56, 8]
  };
  const MARCO = { tambau: [80, 6, 8], busto: [0, 36, 6], cabo: [0, 74, 4], farol: [0, 76, 16] };

  function casa(w, x0, y0, x1, y1, h, cor, k) {
    const { box, set } = w;
    box(x0, y0, 1, x1, y1, h, cor);
    // janelas e porta na frente (lado +x e +y aparecem para a câmera)
    for (let z = 3; z < h; z += 3) {
      for (let y = y0 + 1; y < y1; y += 2) set(x1, y, z, k % 2 ? P.veneziana : '#2b2433');
      for (let x = x0 + 1; x < x1; x += 2) set(x, y1, z, k % 3 ? P.veneziana2 : '#2b2433');
    }
    set(x1, Math.round((y0 + y1) / 2), 1, P.madeira); set(x1, Math.round((y0 + y1) / 2), 2, P.madeira);
    // telhado de telha, duas águas no sentido do maior lado
    const largo = x1 - x0 >= y1 - y0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = largo ? Math.min(y - y0, y1 - y) : Math.min(x - x0, x1 - x);
      for (let z = h + 1; z <= h + 1 + Math.floor(d / 1.6); z++) set(x, y, z, (x + y + z) % 5 === 0 ? P.telha2 : P.telha);
    }
  }
  function coqueiro(w, x, y, z0) {
    const { box, set } = w, h = 6 + (hash(x, y, 3) % 3);
    for (let z = z0; z < z0 + h; z++) set(x + (z - z0 > h - 3 ? 1 : 0), y, z, P.tronco);
    const tx = x + 1, tz = z0 + h;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      for (let k = 1; k <= 3; k++) set(tx + dx * k, y + dy * k, tz - (k > 2 ? 1 : 0), k % 2 ? P.folha : P.folha2);
    }
    set(tx, y, tz, P.folha2); set(tx, y, tz - 1, P.coco);
  }

  function construir() {
    const w = World(NX, NY, NZ), { set, box } = w;
    // chão: cidade, avenida, orla, praia, mar
    for (let y = 0; y < NY; y++) {
      const c = costa(y);
      for (let x = 0; x < NX; x++) {
        if (x >= c + 5) { const onda = (x + y * 2) % 9 === 0 || (x * 3 + y) % 13 === 0; set(x, y, 0, onda ? '#bfe9f2' : (x - c > 14 ? '#3f95b8' : '#5fb8d8')); continue; }
        if (x >= c + 1) { set(x, y, 0, hash(x, y, 1) % 7 ? '#f6e3b0' : '#ecd49a'); continue; }
        if (x >= c - 2) { set(x, y, 0, P.asfalto); if (x === c - 1 && y % 4 < 2) set(x, y, 0, P.faixa); set(x, y, 1, null); continue; }
        if (x === c - 3) { set(x, y, 0, P.rejunte); set(x, y, 1, (y % 3) ? P.calc || '#e6dccb' : '#d9ccb6'); continue; }
        const av = y === 24 || y === 25;
        if (av || ruaX(x) || ruaY(y)) { set(x, y, 0, av && x % 4 < 2 && y === 24 ? P.faixa : P.asfalto); continue; }
        set(x, y, 0, '#d6c6ad'); set(x, y, 1, (x + y) % 2 ? '#e6dccb' : '#ddd0b9');
      }
    }
    // quadras: casinhas coloridas, com lugares especiais
    let k = 0;
    for (let by = 0; by < 7; by++) for (let bx = 0; bx < 6; bx++) {
      const x0 = bx * 14 + 2, y0 = by * 12 + 2, x1 = x0 + 11, y1 = y0 + 9;
      if (x1 >= costa(y0) - 4 || x1 >= costa(y1) - 4) continue;
      const id = bx + ',' + by;
      if (id === '3,3') { // praça com a quadrilha
        LUG.quadrilha = [(x0 + x1) / 2, (y0 + y1) / 2, 9];
        box(x0, y0, 1, x1, y1, 1, '#7fbf6a');
        for (let x = x0; x <= x1; x++) { set(x, y0, 1, '#e6dccb'); set(x, y1, 1, '#e6dccb'); }
        for (let y = y0; y <= y1; y++) { set(x0, y, 1, '#e6dccb'); set(x1, y, 1, '#e6dccb'); }
        for (const [tx, ty] of [[x0 + 2, y0 + 2], [x1 - 2, y1 - 2], [x0 + 2, y1 - 2]]) { box(tx, ty, 2, tx, ty, 5, P.tronco); for (let z = 5; z <= 8; z++) for (let yy = ty - 2; yy <= ty + 2; yy++) for (let xx = tx - 2; xx <= tx + 2; xx++) if (Math.hypot(xx - tx, yy - ty, (z - 6.5) * 1.2) < 2.4) set(xx, yy, z, (xx + yy + z) % 3 ? P.folha : P.folha2); }
        // bandeirinhas de São João
        for (let x = x0 + 1; x < x1; x++) { set(x, y0 + 5, 7, ['#e8473a', '#f2c230', '#3a8fd8', '#e86a92', '#3f9a4c'][x % 5]); }
        box(x0 + 1, y0 + 5, 2, x0 + 1, y0 + 5, 7, P.poste); box(x1 - 1, y0 + 5, 2, x1 - 1, y0 + 5, 7, P.poste);
        continue;
      }
      if (id === '0,5') { // atacarejo, galpão grande
        LUG.atacarejo = [(x0 + x1) / 2, (y0 + y1) / 2, 9];
        box(x0, y0 - 1, 1, x1, y1 + 1, 6, '#b9c0c8'); box(x0, y0 - 1, 7, x1, y1 + 1, 7, '#8f98a3');
        box(x1, y0 + 2, 4, x1, y1 - 2, 6, P.vermelho); for (let y = y0 + 3; y < y1 - 2; y++) set(x1, y, 5, P.amarelo);
        box(x1, y0 + 3, 1, x1, y0 + 6, 3, '#4b5160');
        continue;
      }
      // casas da quadra
      const lotes = [[x0, y0, x0 + 4, y0 + 3], [x0 + 6, y0, x1, y0 + 3], [x0, y0 + 5, x0 + 4, y1], [x0 + 6, y0 + 5, x1, y1]];
      lotes.forEach(([a, b, c, d], i) => {
        k++;
        if (id === '2,2' && i === 0) { // a sua bodega: toldo listrado e placa
          casa(w, a, b, c + 1, d, 5, '#7fd3c3', 1); LUG.loja = [(a + c) / 2, (b + d) / 2, 10];
          for (let y = b; y <= d; y++) { set(c + 2, y, 5, y % 2 ? P.rosa : P.plastico); set(c + 3, y, 4, y % 2 ? P.rosa : P.plastico); }
          box(c + 1, b, 6, c + 1, d, 7, P.amarelo); for (let y = b + 1; y < d; y++) set(c + 1, y, 6, P.vermelho);
          set(c + 3, b, 1, P.cadeira); set(c + 3, d, 1, P.cadeira); set(c + 4, b + 1, 1, P.caramelo);
          return;
        }
        if (id === '3,1' && i === 1) { casa(w, a, b, c, d, 4, '#3a8fd8', 2); LUG.parceiros = [(a + c) / 2, (b + d) / 2, 8]; box(c, b, 5, c, d, 5, P.plastico); set(c, b + 1, 5, '#3a8fd8'); set(c, b + 2, 5, '#3a8fd8'); return; } // Os Parceiros
        if (id === '1,0' && i === 0) { casa(w, a, b, c, d, 6, '#f2a7bf', 3); const tx = a + 2, ty = b + 2; LUG.radio = [tx, ty, 18]; for (let z = 9; z <= 16; z++) set(tx, ty, z, z % 3 ? '#c8322b' : P.plastico); set(tx, ty, 17, P.luz, 1); return; } // rádio
        if (hash(a, b, 9) % 5 === 0) { box(a, b, 1, c, d, 1, '#9fcf86'); set(a + 1, b + 1, 2, P.rosa); set(c - 1, d - 1, 2, P.amarelo); return; }
        if (hash(a, b, 7) % 6 === 0) { box(a + 1, b + 1, 2, a + 1, b + 1, 4, P.tronco); for (let z = 4; z <= 6; z++) for (let yy = b; yy <= b + 2; yy++) for (let xx = a; xx <= a + 2; xx++) set(xx, yy, z, (xx + yy + z) % 3 ? P.folha : P.folha2); return; }
        const h = 3 + (hash(a, b, 2) % 4) + (by < 2 && bx > 3 ? 6 : 0);
        casa(w, a, b, c, d, h, FACH[hash(a, b, 5) % FACH.length], k);
      });
    }
    // orla: coqueiros no calçadão
    for (let y = 3; y < NY - 4; y += 4) { const c = costa(y); if (y >= 20 && y <= 26) continue; coqueiro(w, c - 3, y, 2); }
    // Hotel Tambaú: o prédio redondo na areia
    // (Sérgio Bernardes, 1971: anel baixo em tronco de cone, concreto aparente, empenas radiais, coberta fina em balanço,
    //  pátio redondo com jardim e piscina no meio, talude de grama do lado da cidade e vidro e madeira virados pro mar)
    { const cx = costa(6) + 4, cy = 6, CONC = '#bdb6aa', CONC2 = '#a39b8e', TELHA = '#d9d6cf';
      for (let y = cy - 8; y <= cy + 8; y++) for (let x = cx - 8; x <= cx + 8; x++) {
        const d = Math.hypot(x - cx, y - cy), ang = Math.atan2(y - cy, x - cx), mar = x > cx;
        if (d <= 3.4) { set(x, y, 1, d <= 1.6 ? '#4fc3c9' : '#7fbf6a'); if (d > 1.6 && d <= 2.2 && (x + y) % 3 === 0) set(x, y, 2, P.folha); continue; }
        if (d <= 6.2) {
          const fin = Math.abs(Math.sin(ang * 6)) < 0.22;
          set(x, y, 1, CONC2);
          set(x, y, 2, d > 5.4 ? (fin ? CONC : mar ? ((x + y) % 2 ? '#6fb3cf' : '#8a5a3a') : CONC) : CONC);
          set(x, y, 3, fin && d > 5.4 ? CONC2 : CONC);
        }
        if (d <= 7 && d > 2.8) set(x, y, 4, d > 6.2 ? '#c9c5bc' : TELHA);
        if (!mar && d > 6.2 && d <= 8.2) { set(x, y, 1, '#8fcf76'); if (d <= 7.2) set(x, y, 2, '#7fbf6a'); }
      }
      MARCO.tambau = [cx, cy, 8]; }
    // Busto de Tamandaré: pracinha redonda com o busto
    // (busto de bronze olhando pro mar, pedestal de granito escuro, praça aberta de piso claro)
    { const cy = 36, cx = costa(cy) - 1; for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) { const d = Math.hypot(x - cx, y - cy); if (d <= 4.2) set(x, y, 1, d > 3.4 ? '#d8cdb5' : (x + y) % 2 ? '#f1e9d6' : '#e8dcc2'); }
      box(cx - 1, cy - 1, 2, cx, cy, 2, '#55585e'); box(cx - 1, cy - 1, 3, cx, cy, 4, '#3a3d42');
      set(cx, cy - 1, 5, '#8a6a3a'); set(cx, cy, 5, '#8a6a3a'); set(cx - 1, cy - 1, 5, '#6e5230'); set(cx - 1, cy, 5, '#6e5230'); set(cx, cy, 6, '#9a7a46'); set(cx, cy - 1, 6, '#7a5c32');
      MARCO.busto = [cx, cy, 8]; }
    // barreira do Cabo Branco e o farol
    for (let y = 68; y < NY; y++) { const c = costa(y); for (let x = c - 14; x < c + 2; x++) { const hh = Math.max(1, Math.min(5, Math.round((y - 66) / 3))); for (let z = 1; z <= hh; z++) set(x, y, z, z === hh ? '#7fbf6a' : (z + x) % 2 ? '#c4543d' : '#b5654b'); } }
    { const y = 77, x = costa(y) - 4; box(x, y, 6, x + 1, y + 1, 15, P.plastico); for (let z = 7; z <= 15; z += 3) box(x, y, z, x + 1, y + 1, z, P.vermelho); box(x, y, 16, x + 1, y + 1, 16, P.luz, 1); set(x, y, 17, P.vermelho); MARCO.farol = [x, y, 18]; MARCO.cabo = [x - 6, y - 4, 8]; }
    // a barraca na areia de Cabo Branco (o ponto à venda)
    { const y = 56, x = costa(y) + 2; box(x, y, 1, x + 2, y + 2, 2, P.madeira); for (let yy = y - 2; yy <= y + 4; yy++) for (let xx = x - 2; xx <= x + 4; xx++) if (Math.hypot(xx - x - 1, yy - y - 1) <= 3.2) set(xx, yy, 5, (Math.atan2(yy - y - 1, xx - x - 1) * 3 | 0) % 2 ? P.rosa : P.plastico); set(x + 1, y + 1, 3, P.tronco); set(x + 1, y + 1, 4, P.tronco); LUG.orla = [x + 1, y + 1, 7]; }
    // jangadas no mar
    for (const [y, dx] of [[14, 9], [40, 12], [62, 8]]) { const x = costa(y) + dx; box(x, y, 1, x + 3, y + 1, 1, P.madeira); for (let z = 2; z <= 6; z++) for (let k2 = 0; k2 <= 6 - z; k2++) set(x + 1, y + k2 - 1, z, P.plastico); }
    w.lamps = [];
    faces(w);
    return w;
  }
  let W = null;
  const mundo = () => W || (W = construir());
  return { mundo, LUG, MARCO, NX, NY };
})();
