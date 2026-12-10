// Vixe, Faliu! · protótipo do dia na bodega
// Cena da bodega em corte (sem telhado e sem as paredes da frente), montada em voxel
// e desenhada em pixel isométrico pelo mesmo motor do guia visual (engine.js).
const CENA = (() => {
  const { World, faces, hash, text, P } = VF;
  // a loja cresceu (FX voxels para a frente, FY para o lado): mais chão livre entre as prateleiras e o caixa
  const FX = 12, FY = 10;
  const NX = 60 + FX, NY = 52 + FY, NZ = 30;

  // onde fica cada coisa (coordenadas de voxel)
  const L = {
    caixa: [30, 27.5],                         // onde você fica no caixa
    filaY: 34.5, filaX: [30, 25.5, 21, 16.5, 12, 7.5],   // frente do caixa e fila ao longo da mureta
    deposito: [15.5, 5.5],                     // porta dos fundos
    depositoA: [15.5, -16.5],                  // com a casa do lado: porta do depósito no fundo do anexo
    portaY: [15, 25], porta: [40 + FX, 20],
    calcada: 46 + FX,
    prod: {                                    // onde se pega cada produto
      cafe: [9.5, 12], flocao: [9.5, 18], ovo: [9.5, 24], sabao: [9.5, 30],
      refri: [12.5, 6.5], pao: [22, 9.5], dindin: [29, 10.5]
    }
  };

  // a casa do lado (ampliação): mundo próprio, colado atrás da parede do fundo.
  // y local do anexo = y global + OY; a passagem abre a mureta entre x = PASSA[0] e PASSA[1]
  const OY = 22, NYA = 24, PASSA = [12, 20];

  const C = {
    ...P,
    ladA: '#f1e4cb', ladB: '#d8c4a0', ladR: '#c4543d', ladV: '#3f8f73',
    calc: '#e6dccb', calc2: '#d9ccb6',
    parede: '#7fd3c3', parede2: '#6cc2b2', cap: '#f3eee2',
    tabua: '#b97a45', tabua2: '#9a6236', vidro: '#cfe8ef',
    geladeira: '#e9e6dc', geladeira2: '#c8322b',
    balcao: '#3f8f73', balcao2: '#2f735c', tampo: '#c98a4a', tampo2: '#a8693c'
  };

  function chao(w, up) {
    const { set } = w;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const rua = x >= 53 + FX || y >= 47 + FY;
      if (rua) {
        let c = hash(x, y, 0) % 5 === 0 ? P.asfalto2 : P.asfalto;
        if (x === 56 + FX && y < 46 + FY && ((y >> 2) & 1)) c = P.faixa;
        if (y === 50 + FY && x < 52 + FX && ((x >> 2) & 1)) c = P.faixa;
        set(x, y, 0, c);
        continue;
      }
      set(x, y, 0, C.rejunte);
      if (x === 52 + FX || y === 46 + FY) { set(x, y, 1, P.meiofio); continue; }
      const dentro = (x >= 4 && x <= 39 + FX && y >= 4 && y <= 37 + FY) || (up && up.casa && ((x >= 4 && x <= 39 + FX && y <= 1) || (x >= PASSA[0] && x <= PASSA[1] && y <= 3)));
      if (dentro) {
        // ladrilho hidráulico 6x6: losango vermelho, miolo verde
        const lx = (x - 4) % 6, ly = ((y - 4) % 6 + 6) % 6, d = Math.abs(lx - 2.5) + Math.abs(ly - 2.5);
        set(x, y, 1, d < 1.1 ? C.ladV : d < 2.1 ? C.ladR : d < 3.6 ? C.ladA : C.ladB);
      } else {
        // calçada de lajota
        const lx = x % 4, ly = y % 4;
        set(x, y, 1, (lx === 0 || ly === 0) ? C.rejunte : ((x >> 2) + (y >> 2)) % 2 ? C.calc : C.calc2);
      }
    }
  }

  const AZ = ['1001', '0110', '0110', '1001'];
  function paredes(w, up) {
    const { set, box } = w;
    // parede do fundo (ao longo de y) e parede da esquerda (ao longo de x)
    for (let z = 2; z <= 24; z++) {
      const pa = up.pintura ? '#f2a7bf' : C.parede, pa2 = up.pintura ? '#e58fab' : C.parede2;
      const cor = (u) => z === 2 ? P.rodape : z <= 8 ? (AZ[(z - 3) % 4][u % 4] === '1' ? P.azul : P.azulejoW) : z === 9 ? (up.pintura ? P.amarelo : P.azul) : z === 24 ? C.cap : (up.pintura && z === 10 ? P.amarelo : z % 6 === 0 && u % 7 === 3 ? pa2 : pa);
      for (let y = 2; y <= 39 + FY; y++) { set(2, y, z, cor(y)); set(3, y, z, cor(y)); }
      if (!up.casa) for (let x = 2; x <= 41 + FX; x++) { set(x, 2, z, cor(x)); set(x, 3, z, cor(x)); }
    }
    // com a casa do lado comprada, a parede vira mureta com passagem
    if (up.casa) for (let z = 2; z <= 4; z++) for (let x = 2; x <= 41 + FX; x++) if (x < PASSA[0] || x > PASSA[1]) { set(x, 2, z, z === 4 ? C.rosa : C.cap); set(x, 3, z, z === 4 ? C.rosa : C.cap); }
    // mureta da frente e do lado, cortada baixa para ver por dentro
    for (let z = 2; z <= 4; z++) {
      for (let y = 2; y <= 39 + FY; y++) if (y < L.portaY[0] || y > L.portaY[1]) { set(40 + FX, y, z, z === 4 ? C.rosa : C.cap); set(41 + FX, y, z, z === 4 ? C.rosa : C.cap); }
      for (let x = 2; x <= 41 + FX; x++) { set(x, 38 + FY, z, z === 4 ? C.rosa : C.cap); set(x, 39 + FY, z, z === 4 ? C.rosa : C.cap); }
    }
    // soleira da porta
    for (let y = L.portaY[0]; y <= L.portaY[1]; y++) { set(40 + FX, y, 2, C.tampo2); set(41 + FX, y, 2, C.tampo2); }
    if (!up.casa) decor(w, up);
    vasos(w, up);
    // ventilador de parede (melhoria)
    if (up.ventilador) {
      box(3, 20, 18, 4, 21, 19, P.plastico); box(5, 18, 16, 5, 23, 21, '#9aa3ad');
      for (let k = -2; k <= 2; k++) { set(6, 20 + k, 18 + 0, '#5aa0d8'); set(6, 20, 18 + k + 1, '#5aa0d8'); }
      set(6, 20, 19, P.tinta);
    }
  }

  // o que fica pendurado na parede do fundo (porta do depósito, janela, calendário, relógio, letreiro, quadro)
  function decor(w, up) {
    const { set, box } = w;
    // porta dos fundos com cortina de chita
    box(13, 3, 2, 18, 3, 16, null); box(13, 2, 2, 18, 2, 16, '#3a2730');
    for (let x = 13; x <= 18; x++) for (let z = 4; z <= 16; z++) {
      const h = hash(x * 3, z * 5, 1);
      set(x, 3, z, h % 6 === 0 ? P.amarelo : h % 6 === 1 ? P.plastico : h % 6 === 2 ? P.folha : P.chita);
    }
    box(12, 3, 2, 12, 3, 17, P.branco); box(19, 3, 2, 19, 3, 17, P.branco); box(12, 3, 17, 19, 3, 17, P.branco);
    // janela com veneziana
    box(26, 3, 11, 34, 3, 18, P.branco);
    for (let x = 27; x <= 33; x++) for (let z = 12; z <= 17; z++) set(x, 3, z, (x === 30) ? P.veneziana2 : z % 2 ? P.veneziana : P.veneziana2);
    // calendário de loja
    box(35, 3, 12, 38, 3, 17, P.plastico); box(35, 3, 16, 38, 3, 17, P.vermelho);
    for (let x = 35; x <= 38; x++) for (let z = 12; z <= 14; z++) if ((x + z) % 2) set(x, 3, z, '#9aa3ad');
    // relógio
    box(22, 3, 18, 24, 3, 20, P.plastico); set(23, 3, 19, P.tinta); set(23, 3, 20, P.vermelho);
    // letreiro pintado (melhoria)
    if (up.letreiro) {
      box(5, 3, 19, 39 + FX, 3, 23, P.amarelo);
      for (let x = 5; x <= 39 + FX; x++) { set(x, 4, 19, P.tinta); }
    }
    // plantas e quadro (melhoria)
    if (up.plantas) {
      box(20, 3, 11, 23, 3, 16, C.tampo2); box(21, 3, 12, 22, 3, 15, '#f3e1a8'); set(21, 3, 13, '#5a7fd0'); set(22, 3, 13, '#5a7fd0'); set(21, 3, 14, '#e8c9a0'); set(22, 3, 14, '#e8c9a0');
    }
  }
  function vasos(w, up) {
    const { set, box } = w;
    // filtro de barro na cantoneira do fundo
    box(4, 34 + FY, 12, 6, 37 + FY, 12, C.tabua); box(4, 37 + FY, 9, 4, 37 + FY, 11, C.tabua2);
    box(4, 35 + FY, 13, 5, 36 + FY, 17, P.vaso); box(4, 35 + FY, 18, 5, 36 + FY, 19, '#a64a28'); set(6, 36 + FY, 14, P.plastico);
    if (up.plantas) {
      for (const [px, py] of [[5, 36 + FY], [37 + FX, 9]]) {
        box(px, py, 2, px + 1, py + 1, 4, P.vaso);
        for (let z = 5; z <= 11; z++) for (let y = py - 2; y <= py + 3; y++) for (let x = px - 2; x <= px + 3; x++) {
          const d = Math.hypot(x - px - 0.5, y - py - 0.5, (z - 8) * 0.8), h = hash(x, y, z + 7);
          if (d < 2.6 && h % 3) set(x, y, z, h % 2 ? P.folha : P.folha2);
        }
      }
    }
  }

  function prateleiras(w, up) {
    const { set, box } = w;
    // estante na parede do fundo: montantes em y = 9,15,21,27,33; tábuas em z = 5,10,15
    for (const y of [9, 15, 21, 27, 33]) box(4, y, 2, 6, y, 19, C.tabua2);
    for (const z of [5, 10, 15, 19]) box(4, 9, z, 6, 33, z, z === 19 ? C.tabua2 : C.tabua);
    box(4, 9, 2, 4, 33, 4, C.tabua2);
    // plaquinhas de preço na beira da tábua
    for (const y0 of [10, 16, 22, 28]) for (const z of [5, 10, 15]) set(7, y0 + 2, z, P.plastico);
    // geladeira de refrigerante no canto
    box(5, 4, 2, 9, 8, 18, C.geladeira);
    box(10, 4, 2, 10, 8, 18, up.geladeira2 ? '#3a8fd8' : C.geladeira2);
    box(10, 5, 4, 10, 7, 15, null);
    box(5, 5, 4, 9, 7, 15, null);
    box(5, 5, 4, 5, 7, 15, C.geladeira);
    for (const z of [8, 12]) box(6, 5, z, 9, 7, z, '#9aa3ad');
    box(6, 5, 3, 9, 7, 3, '#9aa3ad');
    set(10, 4, 17, P.plastico); set(10, 8, 17, P.plastico);
    if (up.geladeira2) { box(10, 4, 10, 10, 8, 10, '#3a8fd8'); box(6, 5, 10, 9, 7, 10, null); set(10, 4, 16, P.amarelo); set(10, 8, 16, P.amarelo); }
  }

  // caixa perto da porta: balcão curto com registradora, caderninho e pote de bala
  function balcao(w, up) {
    const set = (x, y, z, c, e) => w.set(x + FX, y + FY, z, c, e), box = (a, b, c, d, e, f, col) => w.box(a + FX, b + FY, c, d + FX, e + FY, f, col);   // o caixa acompanha a porta e a parede do lado
    // balcão junto da porta, ao longo de x; a frente (y 27) dá para a porta, você fica atrás (y 31..)
    for (let x = 30; x <= 38; x++) for (let z = 2; z <= 7; z++) {
      const b1 = up.formica ? '#f2c230' : C.balcao, b2 = up.formica ? '#d9a514' : C.balcao2;
      let c = (x - 30) % 4 === 0 || z === 2 ? b2 : b1;
      if (z >= 4 && z <= 5 && (x - 30) % 4 !== 0) c = up.formica ? ((x % 2) ? P.vermelho : b1) : (x % 2) ? P.amarelo : C.balcao;
      set(x, 29, z, b2); set(x, 28, z, c);
    }
    box(29, 27, 8, 39, 30, 8, up.formica ? '#f3eee2' : C.tampo);
    for (let x = 29; x <= 39; x++) set(x, 27, 8, up.formica ? P.vermelho : C.tampo2);
    if (up.radio) { box(37, 29, 9, 38, 30, 11, P.vermelho); set(37, 29, 10, P.tinta); set(38, 29, 10, '#9aa3ad'); box(38, 30, 12, 38, 30, 15, '#9aa3ad'); }
    // registradora virada para você (visor para trás)
    box(33, 28, 9, 35, 29, 10, P.tinta); box(33, 28, 11, 35, 28, 12, '#9aa3ad'); set(34, 28, 12, '#7fe0a0', 1); box(33, 29, 11, 35, 29, 11, P.tinta);
    if (up.registradora) { box(33, 28, 13, 35, 28, 14, P.tinta); set(33, 28, 14, '#b9f36b', 1); set(34, 28, 14, '#b9f36b', 1); set(35, 28, 14, '#b9f36b', 1); }
    // maquininha de cartão: amarela, com tela e teclado
    if (up.maquininha) { box(36, 28, 9, 36, 29, 9, '#f2c230'); set(36, 28, 10, '#f2c230'); set(36, 29, 10, P.tinta); set(36, 28, 11, '#7fd0ff', 1); }
    // caderninho do fiado
    box(30, 28, 9, 31, 29, 9, P.plastico); set(30, 28, 9, '#3a8fd8'); set(31, 28, 9, '#3a8fd8'); set(30, 29, 10, P.vermelho);
    // pote de bala
    box(36, 28, 9, 37, 29, 11, C.vidro); set(36, 28, 10, P.rosa); set(37, 29, 10, P.amarelo); set(36, 29, 10, P.folha); box(36, 28, 12, 37, 29, 12, P.vermelho);
    // banquinho de quem fica no caixa
    box(33, 34, 2, 33, 34, 4, C.tabua2); box(35, 34, 2, 35, 34, 4, C.tabua2); box(33, 34, 5, 35, 35, 5, C.tabua);
  }
  function moveis(w, up) {
    const { set, box } = w;
    // cesto de pão de madeira encostado na parede
    box(20, 4, 2, 20, 6, 8, C.tabua2); box(24, 4, 2, 24, 6, 8, C.tabua2);
    box(20, 4, 5, 24, 6, 5, C.tabua); box(20, 4, 8, 24, 6, 8, C.tabua);
    box(21, 4, 2, 23, 4, 4, C.tabua2);
    // freezer de dindin (melhoria)
    if (up.freezer) maquina(w, 'freezer', 27, 4, 2);
  }

  function rua(w, up) {
    const { set, box } = w;
    // poste
    box(51 + FX, 2, 2, 51 + FX, 2, 26, P.poste); box(48 + FX, 2, 26, 51 + FX, 2, 26, P.poste); set(48 + FX, 2, 25, P.luz, 1);
    // o Caramelo agora é gente3d.js (G3.caramelo), deitado e abanando o rabo
    // vasos de planta na mureta
    for (const y0 of [5, 31 + FY]) {
      box(43 + FX, y0, 2, 44 + FX, y0 + 1, 4, P.vaso);
      for (let z = 5; z <= 8; z++) for (let y = y0 - 1; y <= y0 + 2; y++) for (let x = 42 + FX; x <= 45 + FX; x++) {
        const d = Math.hypot(x - 43.5 - FX, y - y0 - 0.5, (z - 6) * 1.2), h = hash(x, y, z);
        if (d < 2.1) set(x, y, z, h % 9 === 0 ? P.rosa : h % 2 ? P.folha : P.folha2);
      }
    }
    // cadeiras na calçada (melhoria)
    if (up.cadeiras) {
      for (const y0 of [27 + FY, 33 + FY]) {
        for (const [lx, ly] of [[0, 0], [2, 0], [0, 2], [2, 2]]) box(47 + FX + lx, y0 + ly, 2, 47 + FX + lx, y0 + ly, 3, P.cadeira);
        box(47 + FX, y0, 4, 49 + FX, y0 + 2, 4, P.cadeira); box(50 + FX, y0, 5, 50 + FX, y0 + 2, 7, P.cadeira);
      }
    }
  }

  // luz da noite: quatro lâmpadas pendentes espalhadas pela loja (a loja cresceu e uma só no meio
  // deixava o centro estourado e os cantos no breu), com queda suave (d: 1) para a luz ficar uniforme e quente
  const PEND = [[15, 14], [37, 14], [15, 36], [37, 36]];
  function lampadas(w) {
    w.lamps = [
      { p: [48.5 + FX, 2.5, 24], r: 40, c: [1, 0.64, 0.32], i: 1.6, d: 1 },          // poste de luz de sódio
      ...PEND.map(([x, y]) => ({ p: [x, y, 20], r: 26, c: [1, 0.74, 0.44], i: 0.8, d: 1 })),
      { p: [9, 6, 15], r: 7, c: [0.8, 0.95, 1], i: 0.6 },
      // a gambiarra esquenta a calçada da frente e a do lado (a varanda)
      { p: [47 + FX, 24, 10], r: 36, c: [1, 0.7, 0.4], i: 1.05, d: 1 },
      { p: [22, 44 + FY, 10], r: 36, c: [1, 0.7, 0.4], i: 1.25, d: 1 }
    ];
  }
  // gambiarra de lâmpadas: na bodega corre em cima da mureta (baixa, não tapa a loja);
  // na barraca fica pendurada entre os esteios da frente e do lado, com barriga
  const LAMPS_COR = ['#ffd27a', '#ffb35c', '#ff9f8a', '#fff1b8', '#ffc86b'];
  function gambiarra(w, neg) {
    const fio = neg === 'barraca' ? '#8a6440' : '#6b4a3a';
    const bulbo = (x, y, z, k) => { if (k % 3 === 1) w.set(x, y, z, LAMPS_COR[(k / 3 | 0) % LAMPS_COR.length], 1); else w.set(x, y, z, fio); };
    if (neg === 'barraca') {
      const n1 = 39 + FY - 2;
      for (let y = 3; y <= 38 + FY; y++) { const t = (y - 2) / n1; bulbo(40 + FX, y, 20 - Math.round(Math.sin(t * Math.PI) * 4), y); }
      const n2 = 40 + FX - 2;
      for (let x = 3; x <= 39 + FX; x++) { const t = (x - 2) / n2; bulbo(x, 39 + FY, 20 - Math.round(Math.sin(t * Math.PI) * 5), x); }
      return;
    }
    for (let y = 2; y <= 39 + FY; y++) if (y < L.portaY[0] - 1 || y > L.portaY[1] + 1) bulbo(41 + FX, y, 5, y);
    for (let x = 2; x <= 40 + FX; x++) bulbo(x, 39 + FY, 5, x);
  }
  // a lâmpada que se vê (as outras três ficam no forro que o corte esconde)
  function pendentes(w) { w.box(26, 23, 23, 26, 23, 26, P.tinta); w.set(26, 23, 22, P.luz, 1); }

  // ===== a barraca de coco na orla (mesmas coordenadas da bodega, outra cena) =====
  let NEG = 'bodega';
  // na bodega o caixa fica junto da porta: balcão ao longo de x (29..38, y 27..30), você atrás (y 32.5)
  // e a fila na frente, começando na porta e seguindo para dentro; na barraca continua como era
  const LAY = {
    bodega: { caixa: [34 + FX, 32.5 + FY], filaY: 24.5 + FY, filaX: [34, 29.5, 25, 20.5, 16, 11.5].map(x => x + FX), olhaJ: '-y', olhaC: '+y', atras: q => q[0] > 27.6 + FX && q[1] > 28 + FY },
    barraca: { caixa: [34 + FX, 32.5 + FY], filaY: 24.5 + FY, filaX: [34, 29.5, 25, 20.5, 16, 11.5].map(x => x + FX), olhaJ: '-y', olhaC: '+y', atras: q => q[0] > 27.6 + FX && q[1] > 28 + FY }
  };
  const setNeg = n => { NEG = n; Object.assign(L, LAY[n === 'barraca' ? 'barraca' : 'bodega']); };
  setNeg('bodega');
  const AREIA = ['#ecd9a8', '#e6d09a', '#f0dfb2'], TAB = '#c98a4a', TAB2 = '#9a6236', PALHA = '#d9b85c', PALHA2 = '#b8933a';
  function chaoOrla(w) {
    const { set } = w;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      if (x >= 53 + FX) { let c = hash(x, y, 0) % 5 === 0 ? P.asfalto2 : P.asfalto; if (x === 56 + FX && ((y >> 2) & 1)) c = P.faixa; set(x, y, 0, c); continue; }
      // o mar agora fica atrás da barraca (na orla em volta, vizinhanca.js): deste lado é só areia
      set(x, y, 0, AREIA[1]);
      if (x === 52 + FX) { set(x, y, 1, P.meiofio); continue; }
      if (x >= 46 + FX) {
        // calçadão pintado em tons pastel
        const lx = (x - 46 - FX), ly = y % 6, c = (lx + ly) % 6 < 3 ? '#f4c6d2' : '#f3eee2';
        set(x, y, 1, (y % 6 === 0) ? '#d9ccb6' : c); continue;
      }
      const dentro = x >= 4 && x <= 39 + FX && y >= 4 && y <= 37 + FY;
      if (dentro) set(x, y, 1, (y % 3 === 0) ? TAB2 : (hash(x, y, 1) % 9 === 0 ? TAB2 : TAB));
      else { const h = hash(x, y, 2) % 3; set(x, y, 1, AREIA[h]); }
    }
  }
  function estruturaOrla(w, up) {
    const { set, box } = w;
    const pa = up.pintura ? '#3a8fd8' : TAB2, pa2 = up.pintura ? P.branco : TAB;
    // guarda-corpo baixo de madeira (fundo, esquerda, frente e lado da rua com a entrada)
    for (let z = 2; z <= 4; z++) {
      const c = z === 4 ? pa : pa2;
      for (let y = 2; y <= 39 + FY; y++) { set(2, y, z, c); if (y < L.portaY[0] || y > L.portaY[1]) set(40 + FX, y, z, c); }
      for (let x = 2; x <= 40 + FX; x++) { set(x, 2, z, c); set(x, 39 + FY, z, c); }
    }
    // esteios e beiral de palha (só a franja, para ver por dentro)
    for (const [x, y] of [[2, 2], [40 + FX, 2], [2, 39 + FY], [40 + FX, 39 + FY], [27, 2], [2, 25]]) box(x, y, 2, x, y, 22, pa);
    for (let x = 2; x <= 40 + FX; x++) for (const y of [2]) { box(x, y, 21, x, y, 23, x % 2 ? PALHA : PALHA2); set(x, y, 20, (x % 3) ? PALHA2 : null); }
    for (let y = 2; y <= 39 + FY; y++) { box(2, y, 21, 2, y, 23, y % 2 ? PALHA : PALHA2); if (y % 3) set(2, y, 20, PALHA2); }
    // placa (letreiro): COCO GELADO
    if (up.letreiro) {
      box(14, 2, 13, 42, 2, 19, P.branco);
      let cx = 16;
      for (const pal of ['COCO', 'GELADO']) { let n = 0; text(pal, 18, (c, z) => { set(cx + c, 3, z, pal === 'COCO' ? '#3f9a4c' : '#3a8fd8'); n = Math.max(n, c + 1); }); cx += n + 3; }
    }
    // rede de varanda e espada-de-são-jorge (melhoria "plantas")
    if (up.plantas) {
      for (let x = 10; x <= 20; x++) { const z = 12 - Math.round(Math.sin((x - 10) / 10 * Math.PI) * 4); set(x, 3, z, x % 2 ? P.vermelho : P.amarelo); set(x, 4, z, x % 2 ? P.amarelo : P.vermelho); }
      box(37 + FX, 10, 2, 38 + FX, 11, 4, P.vaso); for (let z = 5; z <= 10; z++) for (const [x, y] of [[37 + FX, 10], [38 + FX, 11], [37 + FX, 11]]) if ((x + y + z) % 3) set(x, y, z, z > 8 ? P.folha2 : P.folha);
    }
    // toldo de lona na entrada (melhoria "ventilador": sombra)
    if (up.ventilador) for (let y = 12; y <= 28; y++) for (let x = 38 + FX; x <= 44 + FX; x++) set(x, y, 18 - Math.floor((x - 38 - FX) / 2), (y >> 1) % 2 ? P.branco : '#3a8fd8');
  }
  function moveisOrla(w, up) {
    const { set, box } = w;
    // prateleira de bambu na parede da esquerda (vagas e1..e3)
    for (const y of [9, 15, 21, 27]) box(4, y, 2, 6, y, 18, PALHA2);
    for (const z of [5, 10, 15]) box(4, 9, z, 6, 27, z, PALHA);
    // expositor de coco: isopor alto, branco e azul (vagas g1, g2)
    box(5, 4, 2, 9, 8, 16, '#f4f4f0'); box(10, 4, 2, 10, 8, 16, '#3a8fd8');
    box(10, 5, 4, 10, 7, 14, null); box(5, 5, 4, 9, 7, 14, null); box(5, 5, 4, 5, 7, 14, '#f4f4f0');
    for (const z of [8, 12]) box(6, 5, z, 9, 7, z, '#c9ced4'); box(6, 5, 3, 9, 7, 3, '#c9ced4');
    // monte de coco verde no chão
    for (const [x, y, z] of [[12, 10, 2], [13, 11, 2], [12, 12, 2], [14, 10, 2], [13, 10, 3], [12, 11, 3]]) { box(x, y, z, x, y, z, '#5aa03a'); }
    // tabuleiro de cocada (vagas p1, p2)
    box(20, 4, 2, 20, 6, 8, TAB2); box(24, 4, 2, 24, 6, 8, TAB2); box(20, 4, 5, 24, 6, 5, P.branco); box(20, 4, 8, 24, 6, 8, TAB);
    // carrinho de picolé (vagas f1, f2)
    if (up.freezer) { maquina(w, 'freezer', 27, 4, 2); set(27, 4, 2, P.tinta); set(31, 4, 2, P.tinta); box(29, 5, 8, 29, 5, 15, '#9aa3ad'); for (let x = 26; x <= 32; x++) for (let y = 3; y <= 7; y++) if (Math.hypot(x - 29, y - 5) < 3.4) set(x, y, 16, (x + y) % 2 ? P.vermelho : P.branco); }
    // coqueiros e guarda-sóis na areia
    coqueiro(w, 45 + FX, 40 + FY); coqueiro(w, 44 + FX, 6); coqueiro(w, 1, 43 + FY);
    if (up.guardasol) for (const [x, y] of [[8, 41], [20, 42], [32, 41], [44, 42]]) maquina(w, 'guardasol', x, y + FY, 1);
  }
  function coqueiro(w, X, Y) {
    const { set } = w;
    for (let z = 1; z <= 22; z++) { const dx = Math.round(Math.sin(z / 9) * 1.5); set(X + dx, Y, z, z % 3 ? '#8a5a3a' : '#6e4628'); }
    const tx = X + Math.round(Math.sin(22 / 9) * 1.5);
    for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) for (let k = 1; k <= 5; k++) set(tx + ax * k, Y + ay * k, 23 - Math.floor(k * k / 6), k % 2 ? P.folha : P.folha2);
    set(tx, Y, 22, '#5aa03a'); set(tx + 1, Y, 21, '#5aa03a');
  }
  // letreiro de madeira na frente da barraca, por cima da entrada, com o nome pintado (como o das vizinhas)
  function letreiroBarraca(w, nome) {
    const ws = String(nome || '').toUpperCase().replace(/[^A-Z0-9ÁÉÍÓÚÂÊÔÃÕÇÀ!&'.\- ]/g, '').split(/\s+/).filter(Boolean), MAX = 38;
    if (!ws.length) return;
    // o maior pedaço do nome que cabe (de preferência o nome inteiro; senão as palavras do fim, que costumam ser o nome mesmo)
    let txt = ws.join(' ');
    for (let k = 0; k < ws.length && VF.textW(txt) > MAX; k++) txt = ws.slice(k + 1).join(' ');
    if (!txt || VF.textW(txt) > MAX) txt = ws.find(p => VF.textW(p) <= MAX) || '';
    if (!txt) return;
    const X = 41 + FX, larg = VF.textW(txt), mid = 20, u0 = Math.round(mid - larg / 2), y0 = u0 - 3, y1 = u0 + larg + 2;
    for (const y of [y0, y1]) w.box(X, y, 2, X, y, 21, TAB2);
    w.box(X, y0, 13, X, y1, 21, '#f3eee2'); for (let y = y0; y <= y1; y++) { w.set(X, y, 13, TAB2); w.set(X, y, 21, TAB2); }
    text(txt, 19, (c, z) => w.set(X, u0 + larg - 1 - c, z, '#3a8fd8'));
  }
  function baseOrla(up) {
    const w = World(NX, NY, NZ);
    chaoOrla(w); if (up.deck) deckAreia(w); estruturaOrla(w, up); moveisOrla(w, up); if (temLanche(up)) bancada(w, up); letreiroBarraca(w, NOME_B);
    if (up.andar) terraco(w);
    // poste do calçadão
    w.box(51 + FX, 2, 2, 51 + FX, 2, 26, P.poste); w.box(48 + FX, 2, 26, 51 + FX, 2, 26, P.poste); w.set(48 + FX, 2, 25, P.luz, 1);
    lampadas(w); pendentes(w); gambiarra(w, 'barraca');
    faces(w); return w;
  }
  function balcaoOrla(w, up) {
    const set = (x, y, z, c, e) => w.set(x + FX, y + FY, z, c, e), box = (a, b, c, d, e, f, col) => w.box(a + FX, b + FY, c, d + FX, e + FY, f, col);   // o caixa acompanha a porta e a parede do lado
    // como na bodega: balcão junto da entrada, ao longo de x; você fica do lado do guarda-corpo, os fregueses do lado da entrada
    const b1 = up.formica ? '#e0a458' : TAB, b2 = up.formica ? '#b8742f' : TAB2;
    for (let x = 30; x <= 38; x++) for (let z = 2; z <= 7; z++) { set(x, 29, z, b2); set(x, 28, z, (x - 30) % 3 === 0 ? b2 : z % 2 ? PALHA : PALHA2); }
    box(29, 27, 8, 39, 30, 8, b1); for (let x = 29; x <= 39; x++) set(x, 27, 8, b2);
    if (up.radio) { box(37, 29, 9, 38, 30, 11, P.vermelho); set(37, 29, 10, P.tinta); box(38, 30, 12, 38, 30, 15, '#9aa3ad'); }
    box(33, 28, 9, 35, 29, 10, P.tinta); box(33, 28, 11, 35, 28, 12, '#9aa3ad'); set(34, 28, 12, '#7fe0a0', 1); box(33, 29, 11, 35, 29, 11, P.tinta);
    if (up.registradora) { box(33, 28, 13, 35, 28, 14, P.tinta); set(33, 28, 14, '#b9f36b', 1); set(34, 28, 14, '#b9f36b', 1); set(35, 28, 14, '#b9f36b', 1); }
    box(30, 28, 9, 31, 29, 9, P.plastico); set(30, 28, 9, '#3a8fd8'); set(31, 28, 9, '#3a8fd8');
    if (up.maquininha) { box(32, 28, 9, 32, 29, 9, '#f2c230'); set(32, 28, 10, '#f2c230'); set(32, 29, 10, P.tinta); set(32, 28, 11, '#7fd0ff', 1); }
    // coco com canudinho no balcão
    box(37, 28, 9, 38, 29, 10, '#5aa03a'); set(38, 28, 11, P.rosa); set(38, 28, 12, P.rosa);
    // banquinho de quem fica no caixa
    box(33, 34, 2, 33, 34, 4, TAB2); box(35, 34, 2, 35, 34, 4, TAB2); box(33, 34, 5, 35, 35, 5, TAB);
    // mesinhas de plástico com cadeiras no deck (melhoria "cadeiras"): quem espera senta
    if (up.cadeiras) for (const [mx, my, cor] of [[38, 7, P.vermelho], [24, 40, P.amarelo], [12, 40, P.vermelho]]) {
      w.box(mx, my, 2, mx, my, 5, cor); w.box(mx - 2, my - 2, 6, mx + 2, my + 2, 6, cor);
      for (const [cx, cy] of [[mx - 4, my], [mx + 4, my]]) { w.box(cx, cy - 1, 2, cx + 1, cy + 1, 3, cor); w.box(cx + (cx < mx ? -1 : 2), cy - 1, 4, cx + (cx < mx ? -1 : 2), cy + 1, 7, cor); }
    }
  }

  // mundo de fundo (tudo menos balcão, produtos e gente)
  function base(up) {
    if (NEG === 'barraca') return baseOrla(up);
    const w = World(NX, NY, NZ);
    chao(w, up); paredes(w, up); prateleiras(w, up); moveis(w, up); if (temLanche(up)) bancada(w, up); rua(w, up); lampadas(w); gambiarra(w, 'bodega');
    if (up.andar) escada(w, false);
    // lâmpadas penduradas
    pendentes(w);
    faces(w); return w;
  }
  function camadaBalcao(up) {
    const w = World(NX, NY, NZ); if (NEG === 'barraca') balcaoOrla(w, up); else balcao(w, up); lampadas(w); faces(w); return w;
  }


  // ===== crescer (v69): escada para o andar de cima, terraço da barraca e deck na areia =====
  function escada(w, madeira) {
    const deg = madeira ? TAB : '#c9b28f', deg2 = madeira ? TAB2 : '#a8916c', cor = madeira ? TAB2 : '#2f2f33';
    for (let i = 0; i < 9; i++) {
      const y = 13 - i, zt = 3 + i * 2;
      w.box(45 + FX - 12, y, 2, 50 + FX - 12, y, zt, deg2);
      w.box(45 + FX - 12, y, zt, 50 + FX - 12, y, zt, deg);
    }
    for (let i = 0; i <= 9; i++) w.set(51 + FX - 12, 13 - i, 6 + i * 2, cor);
    for (let i = 0; i <= 9; i += 3) w.box(51 + FX - 12, 13 - i, 2, 51 + FX - 12, 13 - i, 6 + i * 2, cor);
    w.box(45 + FX - 12, 4, 21, 51 + FX - 12, 4, 21, cor);
  }
  function terraco(w) {
    // mezanino de madeira por cima da prateleira do fundo, com guarda-corpo e rede
    w.box(2, 2, 20, 16, 30, 20, TAB); for (let y = 2; y <= 30; y += 3) w.set(16, y, 20, TAB2);
    for (let y = 2; y <= 30; y++) w.set(16, y, 23, TAB2);
    for (let y = 2; y <= 30; y += 4) w.box(16, y, 21, 16, y, 22, TAB2);
    for (let x = 2; x <= 16; x++) w.set(x, 30, 23, TAB2);
    for (let y = 6; y <= 24; y++) { const z = 27 - Math.round(Math.sin((y - 6) / 18 * Math.PI) * 4); w.set(8, y, z, y % 2 ? P.vermelho : P.amarelo); w.set(9, y, z, y % 2 ? P.amarelo : '#3a8fd8'); }
    w.box(8, 6, 21, 8, 6, 28, TAB2); w.box(8, 24, 21, 8, 24, 28, TAB2);
    // escada de madeira encostada (degraus de 2 em 2)
    for (let z = 2; z <= 20; z++) { w.set(18, 31, z, TAB2); w.set(18, 35, z, TAB2); if (z % 3 === 0) w.box(18, 32, z, 18, 34, z, TAB); }
  }
  function deckAreia(w) {
    for (let y = 40 + FY; y <= 47 + FY; y++) for (let x = 4; x <= 39 + FX; x++) w.set(x, y, 1, (x % 3 === 0) ? TAB2 : (hash(x, y, 3) % 9 === 0 ? TAB2 : TAB));
    for (const [mx, my, cor] of [[14, 44 + FY, '#f4f4f0'], [30, 44 + FY, '#f2c230']]) {
      w.box(mx, my, 2, mx, my, 5, cor); w.box(mx - 2, my - 2, 6, mx + 2, my + 2, 6, cor);
      for (const cx of [mx - 4, mx + 4]) { w.box(cx, my - 1, 2, cx + 1, my + 1, 3, cor); w.box(cx + (cx < mx ? -1 : 2), my - 1, 4, cx + (cx < mx ? -1 : 2), my + 1, 7, cor); }
      w.box(mx, my, 7, mx, my, 17, '#f4f4f0');
      for (let y = my - 6; y <= my + 6; y++) for (let x = mx - 6; x <= mx + 6; x++) { const d = Math.hypot(x - mx, y - my); if (d <= 6) w.set(x, y, 18 - Math.round(d * 0.4), Math.floor((Math.atan2(y - my, x - mx) + Math.PI) / (Math.PI / 4)) % 2 ? '#3a8fd8' : '#f4f4f0'); }
    }
  }
  // o andar de cima visto da rua: o telhado sobe e entra um pavimento rosa com janelas e varanda
  let FORA2 = null;
  function foraComAndar(base) {
    if (FORA2) return FORA2;
    const w = VF.World(base.NX, base.NY, base.NZ), H = 12;
    w.col.set(base.col); w.emi.set(base.emi); w.lamps = base.lamps;
    for (let z = base.NZ - 1; z >= 22; z--) for (let y = 3; y <= 48; y++) for (let x = 3; x <= 50; x++) {
      const i = w.I(x, y, z); if (!w.col[i]) continue;
      if (z + H < w.NZ) { const j = w.I(x, y, z + H); w.col[j] = w.col[i]; w.emi[j] = w.emi[i]; }
      w.col[i] = 0; w.emi[i] = 0;
    }
    const rosa = '#f2a7bf', rosa2 = '#e58fab';
    for (let z = 22; z < 22 + H; z++) {
      const c = (u) => z === 22 ? P.branco : (u + z) % 11 === 0 ? rosa2 : rosa;
      for (let y = 4; y <= 47; y++) { w.set(49, y, z, c(y)); w.set(4, y, z, c(y)); }
      for (let x = 4; x <= 49; x++) { w.set(x, 47, z, c(x)); w.set(x, 4, z, c(x)); }
    }
    // janelas com veneziana verde
    const jan = (fx, a0) => { for (let u = a0; u <= a0 + 5; u++) for (let z = 25; z <= 31; z++) { const borda = u === a0 || u === a0 + 5 || z === 25 || z === 31; const c = borda ? P.branco : z % 2 ? '#3f8f73' : '#2f735c'; if (fx) w.set(49, u, z, c); else w.set(u, 47, z, c); } };
    for (const y0 of [8, 20, 34]) jan(true, y0);
    for (const x0 of [10, 24, 38]) jan(false, x0);
    // varanda na frente, com grade e um vaso
    for (let y = 18; y <= 33; y++) { for (let x = 50; x <= 52; x++) w.set(x, y, 22, P.branco); w.set(52, y, 26, P.tinta); if (y % 2) for (let z = 23; z <= 25; z++) w.set(52, y, z, P.tinta); }
    for (let x = 50; x <= 52; x++) for (const y of [18, 33]) for (let z = 23; z <= 26; z++) w.set(x, y, z, P.tinta);
    w.box(51, 20, 23, 51, 21, 24, P.vaso); for (const [x, y, z] of [[51, 20, 25], [51, 21, 26], [51, 20, 27], [50, 21, 25]]) w.set(x, y, z, P.folha);
    w.cache = {}; VF.faces(w); FORA2 = w; return w;
  }
  // ===== a casa do lado =====
  // sem comprar: a casa fechada do vizinho, com placa de VENDE-SE. Comprada: vira o anexo da loja.
  function anexo(up, fx = FX) {   // fx = 0: o tamanho antigo, para a vista da rua
    const w = World(NX, NYA, NZ), { set, box } = w;
    if (NEG === 'barraca') { faces(w); return w; }
    for (let y = 0; y < NYA; y++) for (let x = 0; x < NX; x++) {
      if (x >= 53 + fx) {
        let c = hash(x, y + 90, 0) % 5 === 0 ? P.asfalto2 : P.asfalto;
        if (x === 56 + fx && (((y - OY) >> 2) & 1)) c = P.faixa;
        set(x, y, 0, c); continue;
      }
      set(x, y, 0, C.rejunte);
      if (x === 52 + fx) { set(x, y, 1, P.meiofio); continue; }
      const gy = y - OY;
      if (up.casa && x >= 4 && x <= 39 + fx && y >= 4) {
        const lx = (x - 4) % 6, ly = ((gy - 4) % 6 + 6) % 6, d = Math.abs(lx - 2.5) + Math.abs(ly - 2.5);
        set(x, y, 1, d < 1.1 ? C.ladV : d < 2.1 ? C.ladR : d < 3.6 ? C.ladA : C.ladB);
      } else {
        const lx = x % 4, ly = ((gy % 4) + 4) % 4;
        set(x, y, 1, (lx === 0 || ly === 0) ? C.rejunte : ((x >> 2) + (gy >> 2)) % 2 ? C.calc : C.calc2);
      }
    }
    if (!up.casa) {
      // a casa do vizinho, fechada: amarelo-ovo, porta de madeira, janela e telhado de telha
      const fa = '#f2c94c', fa2 = '#e0b43a';
      for (let z = 2; z <= 19; z++) for (let y = 2; y <= 23; y++) for (let x = 2; x <= 41 + fx; x++) {
        if (x > 3 && x < 40 + fx && y > 3 && y < 22) continue;
        set(x, y, z, z === 2 ? P.rodape : z === 19 ? C.cap : (x + y + z) % 9 === 0 ? fa2 : fa);
      }
      box(41 + fx, 9, 2, 41 + fx, 14, 13, '#7a4a2a'); box(41 + fx, 9, 13, 41 + fx, 14, 13, P.branco); set(41 + fx, 13, 7, P.amarelo);
      box(41 + fx, 16, 7, 41 + fx, 21, 13, P.branco);
      for (let y = 17; y <= 20; y++) for (let z = 8; z <= 12; z++) set(41 + fx, y, z, z % 2 ? P.veneziana : P.veneziana2);
      box(41 + fx, 3, 7, 41 + fx, 7, 13, P.branco);
      for (let y = 4; y <= 6; y++) for (let z = 8; z <= 12; z++) set(41 + fx, y, z, z % 2 ? P.veneziana : P.veneziana2);
      // telhado de duas águas, cumeeira ao longo de x
      for (let y = 1; y <= 24 && y < NYA; y++) {
        const h = 20 + Math.floor(Math.min(y - 1, 24 - y) / 2);
        for (let x = 1; x <= 42 + fx; x++) {
          set(x, y, h, (x % 3 === 0) ? '#a8432f' : '#c4543d');
          for (let z = 20; z < h; z++) if (x === 1 || x === 42 + fx) set(x, y, z, fa);
        }
      }
      // placa de VENDE-SE na fachada
      box(42 + fx, 4, 15, 42 + fx, 8, 18, P.branco);
      for (let y = 4; y <= 8; y++) set(42 + fx, y, 17, P.vermelho);
      set(42 + fx, 5, 16, P.vermelho); set(42 + fx, 7, 16, P.vermelho);
      box(43 + fx, 6, 2, 43 + fx, 6, 14, C.tabua2);
      w.lamps = [{ p: [48.5 + fx, 12, 24], r: 22, c: [1, 0.82, 0.5], i: 1 }];
      faces(w); return w;
    }
    // comprada: paredes como as da loja, porta do depósito no fundo
    for (let z = 2; z <= 24; z++) {
      const pa = up.pintura ? '#f2a7bf' : C.parede, pa2 = up.pintura ? '#e58fab' : C.parede2;
      const cor = (u) => z === 2 ? P.rodape : z <= 8 ? (AZ[(z - 3) % 4][((u % 4) + 4) % 4] === '1' ? P.azul : P.azulejoW) : z === 9 ? (up.pintura ? P.amarelo : P.azul) : z === 24 ? C.cap : (up.pintura && z === 10 ? P.amarelo : z % 6 === 0 && u % 7 === 3 ? pa2 : pa);
      for (let y = 2; y <= 23; y++) { set(2, y, z, cor(y)); set(3, y, z, cor(y)); }
      for (let x = 2; x <= 41 + fx; x++) { set(x, 2, z, cor(x)); set(x, 3, z, cor(x)); }
    }
    for (let z = 2; z <= 4; z++) for (let y = 2; y <= 23; y++) { set(40 + fx, y, z, z === 4 ? C.rosa : C.cap); set(41 + fx, y, z, z === 4 ? C.rosa : C.cap); }
    decor(w, up);
    // estante de mercearia na parede da esquerda
    for (const y of [5, 12, 19]) box(4, y, 2, 6, y, 19, C.tabua2);
    for (const z of [5, 10, 15, 19]) box(4, 5, z, 6, 19, z, z === 19 ? C.tabua2 : C.tabua);
    box(4, 5, 2, 4, 19, 4, C.tabua2);
    for (const y0 of [6, 13]) for (const z of [5, 10, 15]) set(7, y0 + 2, z, P.plastico);
    // freezer horizontal grande (tampa de vidro)
    box(25, 4, 2, 31, 7, 7, P.plastico); box(25, 7, 3, 31, 7, 6, '#3a8fd8'); for (let x = 25; x <= 31; x++) set(x, 7, 5, P.plastico);
    box(26, 5, 7, 30, 6, 7, null);
    // expositor refrigerado aberto
    box(33, 4, 2, 38, 4, 18, '#e9e6dc'); box(33, 4, 2, 33, 7, 18, '#e9e6dc'); box(38, 4, 2, 38, 7, 18, '#e9e6dc');
    box(33, 4, 18, 38, 7, 18, '#3a8fd8'); box(34, 5, 2, 37, 7, 3, '#9aa3ad');
    for (const z of [7, 11, 15]) box(34, 5, z - 1, 37, 6, z - 1, '#c9ced4');
    set(35, 7, 17, P.luz, 1); set(36, 7, 17, P.luz, 1);
    // caixas do depósito ao lado da porta
    const cxs = [[20, 4, 2], [20, 4, 5], [23, 4, 2], [20, 7, 2], [8, 4, 2]];
    for (const [x, y, z] of cxs) { box(x, y, z, x + 2, y + 2, z + 2, C.tabua); box(x, y + 2, z + 1, x + 2, y + 2, z + 1, C.tabua2); }
    // ventilador de teto (lâmpada) e um vaso de espada-de-são-jorge na entrada
    box(20, 13, 23, 20, 13, 26, P.tinta); set(20, 13, 22, P.luz, 1);
    box(37 + fx, 20, 2, 38 + fx, 21, 4, P.vaso);
    for (let z = 5; z <= 10; z++) for (const [x, y] of [[37 + fx, 20], [38 + fx, 21], [37 + fx, 21]]) if ((x + y + z) % 3) set(x, y, z, z > 8 ? P.folha2 : P.folha);
    w.lamps = [{ p: [20, 13, 22], r: 34, c: [1, 0.86, 0.6], i: 1.6 }, { p: [35.5, 6, 17], r: 8, c: [0.8, 0.95, 1], i: 0.8 }];
    faces(w); return w;
  }

  // ===== máquinas (desenhadas com origem, servem para a cena e para o ícone) =====
  const ALU = '#c9ced4', ALU2 = '#9aa3ad', VIDRO = '#cfe8ef';
  function maquina(w, id, X, Y, Z) {
    const box = (a, b, c, d, e, f, col) => w.box(X + a, Y + b, Z + c, X + d, Y + e, Z + f, col);
    const set = (a, b, c, col, em) => w.set(X + a, Y + b, Z + c, col, em);
    if (id === 'freezer') {
      box(0, 0, 0, 4, 3, 5, P.plastico); box(0, 0, 6, 4, 3, 6, '#3a8fd8');
      box(0, 3, 2, 4, 3, 4, '#3a8fd8'); for (let x = 0; x <= 4; x++) set(x, 3, 3, P.plastico);
      set(2, 3, 5, P.tinta);
    } else if (id === 'cafeteira') {
      box(0, 0, 0, 0, 0, 3, P.vermelho); set(0, 0, 4, P.tinta); set(0, 1, 3, P.tinta);
    } else if (id === 'cuscuzeira') {
      box(0, 0, 0, 1, 1, 2, ALU); box(0, 0, 3, 1, 1, 3, ALU2); set(0, 0, 4, P.tinta); set(1, 1, 1, ALU2);
    } else if (id === 'sanduicheira') {
      box(0, 0, 0, 1, 1, 0, P.tinta); box(0, 0, 1, 1, 1, 1, '#3a3f45'); set(1, 1, 2, P.vermelho); set(0, 1, 1, P.vermelho);
    } else if (id === 'estufa') {
      box(0, 0, 0, 2, 2, 0, ALU); box(0, 0, 0, 2, 0, 4, P.vermelho); box(0, 0, 0, 0, 2, 4, P.vermelho);
      box(0, 1, 2, 2, 2, 2, ALU); box(0, 0, 5, 2, 2, 5, VIDRO); box(2, 2, 0, 2, 2, 5, P.vermelho);
      set(1, 0, 4, P.luz, 1);
    } else if (id === 'gondola') {
      box(0, 0, 0, 7, 3, 1, C.tabua2); box(0, 0, 0, 7, 0, 11, '#e9e6dc');
      for (const z of [2, 6, 10]) box(0, 0, z, 7, 3, z, C.tabua);
      box(0, 0, 0, 0, 3, 11, '#e9e6dc'); set(0, 3, 11, P.vermelho); set(7, 3, 11, P.vermelho);
    } else if (id === 'tapioqueira') {
      box(0, 0, 0, 0, 1, 0, P.tinta); set(0, 0, 1, '#f6f0e0'); set(0, 1, 1, '#f6f0e0');
    } else if (id === 'panela') {
      box(0, 0, 0, 1, 1, 2, ALU); set(0, 0, 3, P.amarelo); set(1, 1, 3, '#8fbf4a'); set(1, 0, 3, P.amarelo);
    } else if (id === 'fogareiro') {
      box(0, 0, 0, 1, 1, 0, P.tinta); set(0, 0, 0, '#ff7a3a', 1); box(0, 0, 1, 1, 1, 2, '#a64a28'); set(0, 1, 3, '#6b3a22');
    } else if (id === 'churrasqueira') {
      box(0, 0, 0, 2, 1, 0, '#2f2f33'); set(1, 0, 0, '#ff5a2a', 1); set(0, 1, 0, '#ff5a2a', 1); box(0, 0, 1, 2, 1, 1, '#5a5f66');
      for (const x of [0, 2]) { set(x, 0, 2, '#f3e1a8'); set(x, 1, 2, '#c98a4a'); }
    } else if (id === 'guardasol') {
      box(4, 4, 0, 4, 4, 10, P.branco);
      for (let x = -1; x <= 9; x++) for (let y = -1; y <= 9; y++) { const d = Math.hypot(x - 4, y - 4); if (d < 5.2) set(x, y, d < 2.5 ? 12 : d < 4 ? 11 : 10, Math.floor(Math.atan2(y - 4, x - 4) / (Math.PI / 4) + 8) % 2 ? P.vermelho : P.branco); }
      box(0, 7, 0, 3, 9, 0, '#2a5aa6'); box(0, 9, 1, 3, 9, 3, '#2a5aa6'); box(6, 7, 0, 9, 9, 0, P.amarelo); box(6, 9, 1, 9, 9, 3, P.amarelo);
    } else if (id === 'casa') {
      box(0, 0, 0, 9, 7, 6, '#f2c94c'); box(0, 0, 0, 9, 7, 0, P.rodape);
      box(9, 2, 0, 9, 3, 4, '#7a4a2a'); box(9, 5, 2, 9, 6, 4, P.branco); set(9, 5, 3, P.veneziana); set(9, 6, 3, P.veneziana);
      for (let y = -1; y <= 8; y++) { const h = 7 + Math.floor(Math.min(y + 1, 8 - y) / 2); box(-1, y, h, 10, y, h, (y % 2) ? '#a8432f' : '#c4543d'); for (let z = 7; z < h; z++) { set(0, y, z, '#f2c94c'); set(9, y, z, '#f2c94c'); } }
      box(10, 0, 4, 10, 1, 6, P.branco); set(10, 0, 5, P.vermelho); set(10, 1, 5, P.vermelho);
    } else if (id === 'geladeira2') {
      box(0, 0, 0, 4, 4, 16, C.geladeira); box(5, 0, 0, 5, 4, 16, '#3a8fd8');
      box(5, 1, 2, 5, 3, 7, VIDRO); box(5, 1, 10, 5, 3, 14, VIDRO); set(5, 4, 8, P.plastico); set(5, 4, 15, P.plastico);
    }
  }
  function bancada(w, up) {
    const { box } = w;
    box(32, 4, 2, 32, 6, 6, C.tabua2); box(39, 4, 2, 39, 6, 6, C.tabua2); box(32, 4, 7, 39, 6, 7, C.tabua);
    box(33, 6, 4, 38, 6, 6, (P.chita));
    if (NEG === 'barraca') {
      if (up.tapioqueira) maquina(w, 'tapioqueira', 32, 4, 8);
      if (up.panela) maquina(w, 'panela', 33, 4, 8);
      if (up.fogareiro) maquina(w, 'fogareiro', 35, 4, 8);
      if (up.churrasqueira) maquina(w, 'churrasqueira', 37, 4, 8);
      return;
    }
    if (up.cafeteira) maquina(w, 'cafeteira', 32, 4, 8);
    if (up.cuscuzeira) maquina(w, 'cuscuzeira', 33, 4, 8);
    if (up.sanduicheira) maquina(w, 'sanduicheira', 35, 4, 8);
    if (up.estufa) maquina(w, 'estufa', 37, 4, 8);
  }
  const temLanche = up => up.cafeteira || up.cuscuzeira || up.sanduicheira || up.estufa || up.tapioqueira || up.panela || up.fogareiro || up.churrasqueira;

  // ===== produtos nas vagas =====
  // geometria de cada vaga: 6 lugares (x, y, z) e se o item cabe largo (2x2) ou estreito (1x1)
  const SEC = { e1: 10, e2: 16, e3: 22, e4: 28 };
  function lugares(v) {
    const s = [];
    if (SEC[v] != null) { for (const z of [6, 11, 16]) for (let k = 0; k < 2; k++) s.push([5, SEC[v] + k * 3, z, 1]); }
    else if (v === 'o1' || v === 'o2') { const x0 = v === 'o1' ? 16 : 20; for (const z of [5, 9, 13]) for (const x of [x0, x0 + 2]) s.push([x, 15, z, 1]); }
    else if (v === 'g1' || v === 'g2') { const y = v === 'g1' ? 5 : 7; for (const z of [4, 9, 13]) for (const x of [8, 6]) s.push([x, y, z, 0]); }
    else if (v === 'p1' || v === 'p2') { const z = v === 'p1' ? 6 : 9; for (const y of [5, 6]) for (const x of [21, 22, 23]) s.push([x, y, z, 0]); }
    else if (v === 'f1') { for (const y of [5, 6]) for (const x of [27, 28, 29]) s.push([x, y, 9, 0]); }
    else if (v === 'f2') { for (const y of [4, 5, 6]) for (const x of [30, 31]) s.push([x, y, 9, 0]); }
    else if (v === 'l1') { for (const z of [8, 9]) for (const [x, y] of [[32, 6], [33, 6], [32, 5]]) s.push([x, y, z, 0]); }
    else if (v === 'l2') { for (const z of [8, 9, 10]) for (const x of [34, 35]) s.push([x, 6, z, 0]); }
    else if (v === 'l3') { for (const z of [8, 9, 10]) for (const x of [36, 36]) s.push([x, 6, z, 0]); }
    else if (v === 'l4') { for (const y of [5, 6]) for (const x of [37, 38, 39]) s.push([x, y, 9, 0]); }
    else if (v === 'a1' || v === 'a2') { const y0 = v === 'a1' ? 6 : 13; for (const z of [6, 11, 16]) for (let k = 0; k < 2; k++) s.push([5, y0 + k * 3, z, 1]); }
    else if (v === 'a3') { for (const z of [7, 11, 15]) for (const x of [34, 36]) s.push([x, 6, z, 0]); }
    else if (v === 'a4') { for (const y of [5, 6]) for (const x of [27, 28, 29]) s.push([x, y, 7, 0]); }
    else if (v === 'l5') { for (const y of [5, 6]) for (const x of [37, 38, 39]) s.push([x, y, 11, 0]); }
    return s;
  }
  // um item pequeno na prateleira, no jeito do produto
  function item(w, p, x, y, z, largo, i) {
    const [c1, c2] = p.cor, f = p.forma;
    if (!largo) {
      if (f === 'garrafa') { w.box(x, y, z, x, y, z + 2, c1); w.set(x, y, z + 3, c2); return; }
      if (f === 'pao' || f === 'rosca') { w.set(x, y, z, (x + y + z) % 2 ? c1 : c2); return; }
      if (f === 'copo') { w.set(x, y, z, c1); return; }
      if (f === 'coco') { w.set(x, y, z, c1); return; }
      if (f === 'milho' || f === 'espeto') { w.set(x, y, z, c1); w.set(x, y, z + 1, c2); return; }
      if (f === 'pote' || f === 'pacote' || f === 'caixa') { w.box(x, y, z, x, y, z + 1, c1); w.set(x, y, z + 1, c2); return; }
      w.set(x, y, z, i % 2 ? c1 : c2); return;
    }
    switch (f) {
      case 'caixa': w.box(x, y, z, x + 1, y + 1, z + 1, c1); w.set(x + 1, y + 1, z + 1, c2); return;
      case 'barra': w.box(x, y, z, x + 1, y + 1, z, c1); w.set(x + 1, y + 1, z, c2); return;
      case 'lata': w.box(x, y, z, x + 1, y + 1, z, c1); w.set(x + 1, y + 1, z, c2); w.box(x, y, z + 1, x + 1, y + 1, z + 1, c1); return;
      case 'ovos': w.box(x, y, z, x + 1, y + 1, z, c2); w.set(x, y + 1, z + 1, c1); w.set(x + 1, y, z + 1, c1); return;
      case 'garrafa': w.box(x + 1, y + 1, z, x + 1, y + 1, z + 2, c1); w.set(x + 1, y + 1, z + 3, c2); w.box(x, y, z, x, y, z + 2, c1); w.set(x, y, z + 3, c2); return;
      case 'pote': w.box(x, y, z, x + 1, y + 1, z + 1, c1); w.box(x, y, z + 1, x + 1, y + 1, z + 1, c2); return;
      case 'queijo': w.box(x, y, z, x + 1, y + 1, z, c1); w.set(x + 1, y + 1, z, c2); return;
      case 'coco': w.box(x, y, z, x + 1, y + 1, z + 1, c1); w.set(x + 1, y + 1, z + 1, c2); return;
      default: w.box(x, y, z, x + 1, y + 1, z + 2, c1); w.box(x + 1, y, z + 1, x + 1, y + 1, z + 1, c2);
    }
  }
  function camadaVaga(v, pid, frac) {
    const an = v[0] === 'a', w = World(NX, an ? NYA : NY, NZ), p = CAT.PROD[pid], s = lugares(v);
    const n = Math.round(frac * s.length);
    for (let i = 0; i < n; i++) item(w, p, s[i][0], s[i][1], s[i][2], s[i][3], i);
    if (an) w.lamps = [{ p: [20, 13, 22], r: 34, c: [1, 0.86, 0.6], i: 1.6 }, { p: [35.5, 6, 17], r: 8, c: [0.8, 0.95, 1], i: 0.8 }]; else lampadas(w);
    faces(w); return w;
  }
  // a gôndola é uma camada própria, ordenada com as pessoas (quem passa atrás dela fica atrás)
  function camadaGondola(itens) {
    const w = World(NX, NY, NZ);
    maquina(w, 'gondola', 16, 13, 2);
    for (const [v, pid, frac] of itens) { const p = CAT.PROD[pid], s = lugares(v), n = Math.round(frac * s.length); for (let i = 0; i < n; i++) item(w, p, s[i][0], s[i][1], s[i][2], s[i][3], i); }
    lampadas(w); faces(w); return w;
  }

  // ===== ícones grandes (cards da loja) =====
  // desenha em escala k: cada voxel vira um cubo k x k x k
  function escala(w, k) {
    return {
      set: (x, y, z, c, e) => { for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) for (let d = 0; d < k; d++) w.set(x * k + a, y * k + b, z * k + d, c, e); },
      box(x0, y0, z0, x1, y1, z1, c) { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, z, c); }
    };
  }
  const luzIcone = w => { w.lamps = [{ p: [14, 14, 18], r: 30, c: [1, 0.9, 0.75], i: 0.9 }]; };
  function icone(pid) {
    const p = CAT.PROD[pid], [c1, c2] = p.cor, w = World(16, 16, 16), b = w.box, s = w.set;
    const cil = (cx, cy, r, z0, z1, col) => { for (let z = z0; z <= z1; z++) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x - cx, y - cy) <= r) s(x, y, z, typeof col === 'function' ? col(x, y, z) : col); };
    const bola = (cx, cy, cz, rx, ry, rz, col) => { for (let z = 0; z < 16; z++) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1) s(x, y, z, typeof col === 'function' ? col(x, y, z) : col); };
    switch (p.forma) {
      case 'pacote': b(5, 6, 0, 10, 9, 9, c1); b(5, 6, 3, 10, 9, 5, c2); b(5, 7, 10, 10, 8, 10, c1); b(6, 9, 6, 9, 9, 8, P.plastico); s(7, 9, 7, c2); s(8, 9, 7, c2); break;
      case 'caixa': b(3, 6, 0, 12, 9, 4, c1); b(3, 9, 1, 12, 9, 3, c2); b(5, 9, 2, 10, 9, 2, P.plastico); break;
      case 'barra': b(4, 5, 0, 11, 10, 2, c1); b(6, 7, 3, 9, 8, 3, c2); break;
      case 'lata': cil(8, 8, 3.5, 0, 3, (x, y, z) => z === 3 ? ALU : z === 1 || z === 2 ? c2 : c1); s(9, 7, 4, ALU2); break;
      case 'ovos': b(3, 4, 0, 12, 11, 1, c2); for (const x of [5, 8, 11]) for (const y of [6, 9]) bola(x - 0.5, y - 0.5, 2.5, 1.4, 1.4, 1.8, c1); break;
      case 'garrafa': cil(8, 8, 2.4, 0, 8, (x, y, z) => z >= 3 && z <= 5 ? c2 : c1); cil(8, 8, 1.2, 9, 11, c1); cil(8, 8, 1.2, 12, 12, c2); break;
      case 'pote': cil(8, 8, 3.5, 0, 4, c1); cil(8, 8, 3.8, 5, 5, c2); b(7, 11, 2, 8, 11, 3, c2); break;
      case 'queijo': b(2, 6, 1, 12, 9, 3, c1); for (const x of [4, 7, 10]) b(x, 6, 3, x, 9, 3, c2); b(13, 7, 2, 15, 8, 2, C.tabua); break;
      case 'pao': for (const [x, y] of [[5, 6], [9, 7], [7, 10]]) bola(x, y, 1.6, 3, 1.8, 1.6, (X, Y, Z) => Z >= 2 && (X + Y) % 3 === 0 ? c2 : c1); break;
      case 'bolo': cil(8, 8, 5, 0, 3, (x, y, z) => z === 3 ? c2 : c1); for (let z = 0; z <= 3; z++) for (let y = 8; y < 14; y++) for (let x = 8; x < 14; x++) if (x - 8 < y - 8 + 3) s(x, y, z, null); break;
      case 'rosca': for (let z = 0; z <= 2; z++) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 8, y - 8); if (d <= 5 && d >= 2.2) s(x, y, z, z === 2 && (x + y) % 2 ? c2 : c1); } break;
      case 'dindin': b(6, 7, 0, 8, 9, 8, c1); b(6, 7, 2, 8, 9, 2, c2); b(7, 8, 9, 7, 8, 10, P.plastico); break;
      case 'picole': b(5, 7, 4, 10, 9, 12, c1); b(5, 7, 10, 10, 9, 12, c2); b(7, 8, 0, 8, 8, 3, '#e0c08a'); break;
      case 'copo': cil(8, 8, 2.5, 0, 5, P.plastico); cil(8, 8, 2, 5, 5, c2); s(7, 8, 7, '#e6edf0'); s(8, 7, 8, '#e6edf0'); s(9, 8, 9, '#e6edf0'); break;
      case 'cuscuz': cil(8, 8, 5.5, 0, 0, P.plastico); bola(8, 8, 1, 4.5, 4.5, 4, c1); bola(9, 9, 5.2, 2, 2, 0.9, P.plastico); s(9, 9, 6, P.amarelo); break;
      case 'misto': b(3, 4, 0, 12, 11, 1, c1); b(3, 4, 2, 12, 11, 2, c2); b(3, 4, 3, 12, 11, 4, c1); for (const x of [5, 8, 11]) s(x, 7, 4, '#b8742f'); break;
      case 'coxinha': bola(8, 8, 3.5, 3.5, 3.5, 3.5, c1); bola(8, 8, 7.5, 2, 2, 2.5, c1); s(8, 8, 10, c2); s(9, 10, 3, c2); break;
      case 'coco': bola(8, 8, 5, 5, 5, 5.2, (x, y, z) => z > 8 && Math.hypot(x - 8, y - 8) < 2 ? c2 : (x + z) % 5 === 0 ? '#4a8a2e' : c1); cil(9, 8, 0.6, 9, 14, P.rosa); break;
      case 'milho': for (let z = 0; z < 14; z++) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const r = 2.6 - Math.abs(z - 7) / 6; if (Math.hypot(x - 8, y - 8) <= r) s(x, y, z, (x + y + z) % 2 ? c1 : '#e0a82a'); } for (const [x, y] of [[5, 8], [11, 8]]) for (let z = 0; z < 8; z++) s(x, y, z, c2); break;
      case 'espeto': for (let z = 0; z < 15; z++) s(8, 8, z, '#e0c08a'); b(6, 6, 5, 10, 10, 12, c1); for (const z of [6, 9, 12]) b(6, 6, z, 10, 10, z, c2); break;
      case 'pastel': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 8, y - 4); if (d <= 7 && y >= 4) { s(x, y, 0, c1); s(x, y, 1, d > 6 ? c2 : c1); if (d < 5) s(x, y, 2, c1); } } break;
    }
    luzIcone(w); faces(w); return w;
  }
  function iconeMaq(id) {
    const k = { tapioqueira: 9, panela: 7, fogareiro: 7, churrasqueira: 6, guardasol: 3, casa: 3, freezer: 3, geladeira2: 2, gondola: 3, cafeteira: 6, cuscuzeira: 6, sanduicheira: 8, estufa: 5 }[id] || 4, w = World(44, 44, 44), e = escala(w, k);
    maquina(e, id, id === 'casa' || id === 'guardasol' ? 2 : 1, id === 'casa' || id === 'guardasol' ? 2 : 1, 0);
    if (id === 'cafeteira') { e.box(2, 2, 0, 2, 2, 0, P.plastico); e.set(2, 2, 1, '#5a3a28'); }
    luzIcone(w); w.lamps[0].p = [30, 30, 34]; w.lamps[0].r = 60; faces(w); return w;
  }

  // ícones voxel dos equipamentos e reformas (cards da noite): o mesmo objeto que aparece na loja
  function iconeMel(id, neg) {
    const w = World(44, 44, 44), e = escala(w, 3), B = (a, b, c, d, f, g, col) => e.box(a, b, c, d, f, g, col), S = (x, y, z, c) => e.set(x, y, z, c);
    const barraca = neg === 'barraca', circ = (cx, cy, r, z0, z1, f) => { for (let z = z0; z <= z1; z++) for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const d = Math.hypot(x - cx, y - cy); if (d <= r) S(x, y, z, f(x, y, z, d)); } };
    switch (id) {
      case 'ventilador':
        if (barraca) { for (let y = 1; y <= 12; y++) for (let x = 1; x <= 10; x++) S(x, y, 9 - Math.floor(x / 3), (y >> 1) % 2 ? P.branco : '#3a8fd8'); B(1, 1, 0, 1, 1, 9, TAB2); B(1, 12, 0, 1, 12, 9, TAB2); break; }
        B(4, 5, 0, 8, 9, 0, '#9aa3ad'); B(6, 7, 1, 6, 7, 6, '#9aa3ad'); B(5, 6, 7, 7, 8, 8, P.plastico);
        for (let z = 6; z <= 14; z++) for (let x = 2; x <= 10; x++) { const d = Math.hypot(x - 6, z - 10); if (d > 4.4) continue; const ang = Math.atan2(z - 10, x - 6), pa = Math.cos(ang * 3) > 0.2; S(x, 9, z, d > 3.6 ? '#9aa3ad' : d < 1 ? P.tinta : pa ? '#5aa0d8' : (x + z) % 2 ? '#c9ced4' : null); }
        break;
      case 'maquininha':
        B(4, 2, 0, 9, 11, 1, '#f2c230'); B(5, 3, 2, 8, 5, 2, '#7fd0ff'); for (let y = 7; y <= 10; y++) for (let x = 5; x <= 8; x++) S(x, y, 2, (x + y) % 2 ? P.tinta : P.plastico); S(8, 10, 2, '#3f9a4c'); S(5, 10, 2, P.vermelho);
        B(5, 0, 2, 8, 1, 5, P.plastico); break;
      case 'registradora':
        B(1, 2, 0, 11, 10, 3, barraca ? '#e0a458' : '#c8322b'); B(1, 2, 4, 11, 6, 6, barraca ? '#e0a458' : '#c8322b');
        B(3, 3, 7, 9, 4, 9, P.tinta); B(4, 4, 8, 8, 4, 8, '#7fe0a0');
        for (let y = 7; y <= 9; y++) for (let x = 2; x <= 10; x += 2) S(x, y, 4, P.plastico);
        B(2, 10, 1, 10, 10, 2, '#9aa3ad'); break;
      case 'radio':
        B(2, 4, 0, 11, 8, 6, P.vermelho); for (let z = 1; z <= 5; z++) for (let x = 3; x <= 6; x++) if (Math.hypot(x - 4.5, z - 3) < 2.3) S(x, 8, z, (x + z) % 2 ? '#2f2f33' : '#4a4a50');
        B(8, 8, 2, 10, 8, 4, '#f3eee2'); S(9, 8, 3, P.amarelo); B(4, 6, 8, 9, 6, 8, '#9aa3ad'); S(4, 6, 7, '#9aa3ad'); S(9, 6, 7, '#9aa3ad'); B(10, 5, 7, 10, 5, 14, '#c9ced4'); break;
      case 'pintura': {
        const cor = barraca ? '#3a8fd8' : '#f2a7bf';
        circ(5, 6, 3.6, 0, 7, (x, y, z, d) => z === 7 ? (d < 3 ? cor : '#9aa3ad') : z >= 2 && z <= 4 ? (barraca ? P.branco : P.amarelo) : '#c9ced4');
        B(10, 6, 2, 10, 6, 11, '#8a5a3a'); B(9, 5, 0, 11, 7, 1, cor); B(9, 6, 0, 11, 6, 2, cor); for (let k = 0; k < 4; k++) S(2 + k * 2, 11, 0, cor); break;
      }
      case 'plantas':
        B(3, 3, 0, 9, 9, 4, P.vaso); B(2, 2, 5, 10, 10, 5, '#a64a28');
        for (const [x, y, h] of [[4, 5, 13], [6, 4, 11], [7, 7, 14], [5, 8, 10], [8, 5, 12], [6, 6, 9]]) for (let z = 6; z <= h; z++) { S(x, y, z, z === h ? '#c9d86a' : (z + x) % 3 ? P.folha : P.folha2); if (z > 8 && z < h - 1) S(x + 1, y, z, '#c9d86a'); }
        break;
      case 'formica':
        B(1, 3, 0, 12, 8, 5, barraca ? TAB : '#f2c230'); for (let x = 1; x <= 12; x++) S(x, 8, 3, barraca ? TAB2 : x % 2 ? P.vermelho : '#f2c230');
        B(0, 2, 6, 13, 9, 6, barraca ? TAB2 : '#f3eee2'); for (let x = 0; x <= 13; x++) S(x, 9, 6, barraca ? TAB : P.vermelho); break;
      case 'cadeiras': {
        const c = barraca ? TAB : P.vermelho;
        for (const [x, y] of [[3, 3], [9, 3], [3, 9], [9, 9]]) B(x, y, 0, x, y, 4, c);
        B(3, 3, 5, 9, 9, 5, c); if (!barraca) { B(3, 9, 6, 9, 9, 12, c); for (let x = 4; x <= 8; x += 2) S(x, 9, 9, null); } break;
      }
      case 'letreiro':
        B(1, 6, 0, 1, 6, 4, P.tinta); B(12, 6, 0, 12, 6, 4, P.tinta);
        B(0, 6, 5, 13, 6, 12, barraca ? P.branco : P.amarelo); for (let x = 0; x <= 13; x++) { S(x, 6, 5, P.tinta); S(x, 6, 12, P.tinta); }
        for (const [x, z] of [[2, 7], [2, 8], [2, 9], [2, 10], [3, 10], [3, 7], [5, 7], [5, 8], [5, 9], [5, 10], [6, 10], [6, 7], [7, 7], [7, 8], [7, 9], [7, 10], [9, 7], [9, 8], [9, 9], [9, 10], [10, 10], [11, 10], [11, 9], [11, 8], [11, 7], [10, 7]]) S(x, 7, z, barraca ? '#3f9a4c' : P.vermelho);
        break;
      default: B(3, 3, 0, 9, 9, 6, P.plastico);
    }
    luzIcone(w); w.lamps[0].p = [30, 30, 34]; w.lamps[0].r = 60; faces(w); return w;
  }

  // ===== gente =====
  // spec: pele, roupa ('camisa'|'vestido'|'regata'|'avental'), c1, c2 (estampa), perna ('bermuda'|'calca'|'saia'), cp,
  //       cabelo, estilo ('curto'|'longo'|'coque'|'careca'|'bone'|'cacheado'), chinelo, extra ('oculos'|'sacola'|'toalha')
  function gente(w, ox, oy, oz, s, face) {
    const ink = P.tinta, sk = s.pele;
    const p = (lx, ly, lz, c) => face === 'y' ? w.set(ox + lx, oy + ly, oz + lz, c) : w.set(ox + ly, oy + 4 - lx, oz + lz, c);
    const B = (x0, y0, z0, x1, y1, z1, c) => { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) p(x, y, z, typeof c === 'function' ? c(x, y, z) : c); };
    const est = (x, y, z) => {
      if (!s.c2) return s.c1;
      if (s.padrao === 'lisa') return s.c1;
      if (s.padrao === 'listra') return z % 2 ? s.c1 : s.c2;
      if (s.padrao === 'time') return (x === 2 || z === 6) ? s.c2 : s.c1;
      if (s.padrao === 'chita') { const h = hash(x * 3 + 1, y * 5 + 2, z * 7); return h % 7 === 0 ? P.amarelo : h % 7 === 1 ? P.plastico : h % 7 === 2 ? P.folha : s.c1; }
      return (x + z) % 3 === 0 ? s.c2 : s.c1;
    };
    // pés e pernas
    for (const lx of [1, 3]) { B(lx, 1, 0, lx, 2, 0, s.chinelo); p(lx, 3, 0, sk); B(lx, 2, 1, lx, 2, 1, s.perna === 'calca' ? s.cp : sk); B(lx, 2, 2, lx, 2, 2, s.perna === 'bermuda' || s.perna === 'calca' ? s.cp : sk); }
    // corpo
    if (s.roupa === 'vestido') { B(0, 1, 2, 4, 3, 6, est); if (s.perna === 'saia') B(-1, 1, 2, 5, 3, 2, est); }
    else {
      if (s.perna === 'saia') { B(0, 1, 2, 4, 3, 3, s.cp); B(-1, 1, 2, 5, 3, 2, s.cp); } else B(0, 1, 2, 4, 3, 2, s.cp);
      B(0, 1, s.perna === 'saia' ? 4 : 3, 4, 3, 6, est);
      if (s.roupa === 'regata') { p(0, 3, 6, sk); p(4, 3, 6, sk); }
      if (s.roupa === 'avental') { B(1, 4, 2, 3, 4, 6, s.c2); p(0, 4, 6, s.c2); p(4, 4, 6, s.c2); }
    }
    if (s.corpo === 'cheinho') B(0, 4, 3, 4, 4, 5, (x, y, z) => (x === 0 || x === 4) && z === 5 ? (s.roupa === 'regata' ? est(x, y, z) : est(x, y, z)) : est(x, y, z));
    if (s.corpo === 'forte') { B(-1, 1, 5, -1, 3, 6, est); B(5, 1, 5, 5, 3, 6, est); }
    // braços
    const manga = s.roupa === 'regata' ? sk : (s.roupa === 'vestido' ? est : est);
    for (const lx of [-1, 5]) { B(lx, 2, 6, lx, 2, 6, s.roupa === 'regata' ? sk : manga); B(lx, 2, 3, lx, 2, 5, sk); }
    if (s.extra === 'sacola') { B(6, 2, 1, 6, 3, 3, '#f4f4f0'); p(6, 2, 4, '#9aa3ad'); }
    if (s.extra === 'toalha') B(4, 1, 7, 5, 2, 7, (x, y) => (x + y) % 2 ? P.vermelho : P.plastico);
    // cabeça
    B(0, 0, 7, 4, 4, 11, sk);
    p(1, 4, 9, ink); p(3, 4, 9, ink); p(2, 4, 8, '#5a2f24');
    const cb = s.cabelo;
    switch (s.estilo) {
      case 'careca': B(0, 0, 8, 0, 3, 10, cb); B(4, 0, 8, 4, 3, 10, cb); B(0, 0, 8, 4, 0, 10, cb); break;
      case 'curto': B(0, 0, 10, 4, 4, 11, cb); B(0, 0, 8, 4, 0, 11, cb); B(0, 1, 9, 0, 2, 10, cb); B(4, 1, 9, 4, 2, 10, cb); B(1, 4, 11, 3, 4, 11, cb); break;
      case 'bone': B(0, 0, 10, 4, 4, 11, s.c2 || P.azul); B(1, 5, 10, 3, 6, 10, s.c2 || P.azul); B(0, 0, 8, 4, 0, 9, cb); B(0, 1, 8, 0, 2, 9, cb); B(4, 1, 8, 4, 2, 9, cb); break;
      case 'coque': B(0, 0, 11, 4, 4, 11, cb); B(0, 0, 8, 4, 1, 10, cb); B(0, 2, 9, 0, 3, 10, cb); B(4, 2, 9, 4, 3, 10, cb); B(1, 0, 12, 3, 1, 13, cb); break;
      case 'cacheado': B(-1, -1, 9, 5, 3, 12, (x, y, z) => (x >= 0 && x <= 4 && y >= 0 && z <= 11 && y >= 1 && z < 10) ? sk : cb); B(0, 3, 12, 4, 4, 12, cb); break;
      case 'chuquinhas': B(0, 0, 10, 4, 4, 11, cb); B(0, 0, 8, 4, 0, 11, cb); B(0, 1, 9, 0, 2, 10, cb); B(4, 1, 9, 4, 2, 10, cb);
        B(-2, 1, 10, -1, 2, 12, cb); B(5, 1, 10, 6, 2, 12, cb); p(-1, 2, 10, s.c2 || P.rosa); p(5, 2, 10, s.c2 || P.rosa); break;
      case 'trancas': B(0, 0, 10, 4, 4, 11, cb); B(0, 0, 8, 4, 0, 11, cb); B(0, 1, 9, 0, 2, 10, cb); B(4, 1, 9, 4, 2, 10, cb);
        for (const lx of [0, 4]) { B(lx, -1, 4, lx, -1, 9, (x, y, z) => z % 2 ? cb : P.tinta); } break;
      case 'blackpower': B(-1, -1, 9, 5, 4, 14, (x, y, z) => (x >= 0 && x <= 4 && y >= 1 && z <= 10) ? sk : cb); break;
      case 'rabo': B(0, 0, 10, 4, 4, 11, cb); B(0, 0, 8, 4, 0, 11, cb); B(0, 1, 9, 0, 2, 10, cb); B(4, 1, 9, 4, 2, 10, cb); B(2, -1, 7, 2, -1, 11, cb); p(2, -1, 11, s.c2 || P.amarelo); break;
      case 'capacete': { const hc = s.c2 || P.vermelho; B(0, 0, 10, 4, 4, 12, hc); B(0, 0, 8, 4, 0, 11, hc); B(0, 1, 8, 0, 3, 11, hc); B(4, 1, 8, 4, 3, 11, hc); B(1, 4, 12, 3, 4, 12, '#f4f4f0'); B(0, 5, 10, 4, 5, 10, '#2b3440'); break; }
      case 'chapeu': B(0, 0, 8, 4, 0, 10, cb); B(-1, -1, 11, 5, 5, 11, '#e8c66a'); B(0, 0, 12, 4, 4, 13, '#e8c66a'); B(0, 0, 12, 4, 4, 12, (x, y) => (x === 0 || x === 4 || y === 0 || y === 4) ? '#c8322b' : '#e8c66a'); break;
      default: // longo
        B(-1, -1, 8, 5, 2, 12, (x, y, z) => (x >= 0 && x <= 4 && y >= 0 && z <= 11 && y >= 1) ? sk : cb);
        B(0, 3, 11, 4, 4, 12, cb); B(-1, 3, 8, -1, 3, 11, cb); B(5, 3, 8, 5, 3, 11, cb); B(1, 0, 13, 3, 1, 13, cb);
    }
    p(1, 4, 9, ink); p(3, 4, 9, ink);
    const pelo = s.pelo || cb;
    if (s.rosto === 'bigode') { p(1, 5, 8, pelo); p(2, 5, 8, pelo); p(3, 5, 8, pelo); }
    else if (s.rosto === 'barba') { B(0, 4, 7, 4, 4, 7, pelo); p(0, 4, 8, pelo); p(4, 4, 8, pelo); B(0, 3, 7, 0, 3, 8, pelo); B(4, 3, 7, 4, 3, 8, pelo); p(1, 5, 8, pelo); p(3, 5, 8, pelo); }
    else if (s.rosto === 'cavanhaque') { p(2, 4, 7, pelo); p(2, 5, 7, pelo); p(1, 5, 8, pelo); p(3, 5, 8, pelo); }
    if (s.aces === 'brinco') { p(-1, 2, 8, P.amarelo); p(5, 2, 8, P.amarelo); }
    if (s.aces === 'escuros') { p(0, 4, 9, ink); p(1, 5, 9, ink); p(2, 4, 9, ink); p(3, 5, 9, ink); p(4, 4, 9, ink); }
    if (s.extra === 'oculos' || s.aces === 'oculos') { p(0, 4, 9, ink); p(4, 4, 9, ink); p(2, 4, 9, ink); }
    else if (s.estilo !== 'longo' && s.estilo !== 'cacheado') { p(0, 4, 9, P.plastico); p(4, 4, 9, P.plastico); }
  }

  // modelo isolado de uma pessoa, virado para +x, -x, +y ou -y
  const cacheGente = {};
  function modelo(spec, dir) {
    const key = JSON.stringify(spec) + dir;
    if (cacheGente[key]) return cacheGente[key];
    const t = World(14, 14, 16);
    gente(t, 4, 4, 0, spec, dir[1]);
    let w = t;
    if (dir[0] === '-') {
      w = World(14, 14, 16);
      for (let z = 0; z < 16; z++) for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
        const i = t.I(x, y, z); if (!t.col[i]) continue;
        // espelha no eixo para onde olha (o centro do boneco fica em 6,6)
        const X = dir[1] === 'x' ? 12 - x : x, Y = dir[1] === 'y' ? 12 - y : y;
        if (X < 0 || Y < 0) continue;
        const j = w.I(X, Y, z); w.col[j] = t.col[i]; w.emi[j] = t.emi[i];
      }
    }
    w.lamps = [{ p: [11, 11, 15], r: 20, c: [1, 0.86, 0.62], i: 1.1 }];
    let sx = 0, sy = 0, n = 0;
    for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if (w.col[w.I(x, y, 0)]) { sx += x + 0.5; sy += y + 0.5; n++; }
    w.pe = [sx / n, sy / n];
    faces(w);
    return (cacheGente[key] = w);
  }

  // ===== entregador do app, montado: bicicleta, jegue ou moto (sempre andando no eixo y) =====
  const BOLSA = '#f07a2a', BOLSA2 = '#ffd23a';
  function bolsa(set, x0, y0, z0, x1, y1, z1) {
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
      set(x, y, z, z === z0 + 1 || z === z0 + 2 ? BOLSA2 : (x === x0 || x === x1) && (y + z) % 3 === 0 ? '#d4601c' : BOLSA);
  }
  function roda(set, cy, r, x0, x1, pneu, aro) {
    for (let z = 0; z <= 2 * r + 1; z++) for (let y = cy - r - 1; y <= cy + r + 1; y++) {
      const d = Math.hypot(y - cy, z - r - 0.5);
      for (let x = x0; x <= x1; x++) {
        if (d > r - 0.6 && d < r + 0.7) set(x, y, z, pneu);
        else if (d < 0.8) set(x, y, z, aro);
        else if (aro && d < r - 0.6 && (y === cy || z === r)) set(x, y, z, '#c9cdd2');
      }
    }
  }
  const cacheMont = {};
  function montado(tipo, spec, dir, semGente) {
    const key = tipo + JSON.stringify(spec) + dir + (semGente ? '|s' : '');
    if (semGente) { const g0 = gente; gente = () => {}; try { return montado0(tipo, spec, dir, key); } finally { gente = g0; } }
    return montado0(tipo, spec, dir, key);
  }
  function montado0(tipo, spec, dir, key) {
    if (cacheMont[key]) return cacheMont[key];
    const NXm = 18, NYm = 24, NZm = 26, t = World(NXm, NYm, NZm), set = (x, y, z, c) => { if (x >= 0 && y >= 0 && z >= 0 && x < NXm && y < NYm && z < NZm) t.set(x, y, z, c); };
    const B = (x0, y0, z0, x1, y1, z1, c) => { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, z, typeof c === 'function' ? c(x, y, z) : c); };
    let oz = 4, oy = 6;
    if (tipo === 'bicicleta') {
      const fr = '#2a7fc4';
      gente(t, 6, oy, oz, spec, 'y');
      roda(set, 4, 2, 8, 8, '#2b2b2f', '#c9cdd2'); roda(set, 15, 2, 8, 8, '#2b2b2f', '#c9cdd2');
      for (let i = 0; i <= 10; i++) { const y = 4 + i, z = 3 + Math.round(i * 0.3); set(8, y, z, fr); }
      B(8, 7, 3, 8, 7, 6, fr); B(8, 14, 3, 8, 14, 8, fr); B(6, 14, 8, 10, 14, 8, '#2b2b2f');
      B(7, 6, 6, 9, 8, 6, '#2b2b2f');
      // cesto de palha na frente e bolsa do app no bagageiro
      B(7, 15, 6, 9, 17, 8, (x, y, z) => (x + y + z) % 2 ? '#c99a4f' : '#a87a35'); B(8, 16, 8, 8, 16, 8, '#f4f4f0');
      B(7, 2, 5, 9, 5, 5, '#5a5f66'); bolsa(set, 6, 1, 6, 10, 5, 10);
    } else if (tipo === 'moto') {
      oz = 5; oy = 6;
      gente(t, 6, oy, oz, spec, 'y');
      const lat = '#c8322b';
      roda(set, 4, 2, 7, 9, '#232326', '#8a8f96'); roda(set, 16, 2, 7, 9, '#232326', '#8a8f96');
      B(7, 5, 3, 9, 15, 5, (x, y, z) => z === 5 && y > 11 ? '#e8e2d6' : lat);   // corpo e tanque
      B(7, 11, 6, 9, 13, 7, lat); B(7, 6, 6, 9, 10, 6, '#1d1d20');                  // tanque e banco
      B(8, 16, 4, 8, 16, 9, '#8a8f96'); B(5, 15, 9, 11, 15, 9, '#2b2b2f');            // garfo e guidão
      set(8, 17, 7, '#fff2a8'); set(8, 17, 8, '#fff2a8');                            // farol
      B(10, 4, 2, 10, 9, 2, '#c9cdd2');                                              // escapamento
      bolsa(set, 6, 0, 6, 10, 4, 12);                                                // baú do app
      B(7, 2, 3, 9, 4, 5, lat);
    } else {    // jegue com caçuás de palha
      oz = 9; oy = 4;
      const pe = '#8f8172', pe2 = '#6f6356', bar = '#ddd3c4';
      for (const [lx, ly] of [[6, 5], [10, 5], [6, 13], [10, 13]]) { B(lx, ly, 0, lx, ly, 0, '#3a2e25'); B(lx, ly, 1, lx, ly, 5, pe2); }
      B(6, 4, 6, 10, 14, 10, (x, y, z) => z === 6 && x > 6 && x < 10 ? bar : pe);   // corpo, barriga clara
      B(8, 3, 7, 8, 3, 9, pe2); set(8, 2, 6, '#3a2e25');                            // rabo
      B(7, 15, 9, 9, 16, 12, pe);                                                   // pescoço
      B(7, 16, 11, 9, 19, 14, pe); B(7, 20, 11, 9, 20, 12, bar); set(7, 20, 12, '#3a2e25'); set(9, 20, 12, '#3a2e25');
      set(7, 19, 13, P.tinta); set(9, 19, 13, P.tinta);                             // olhos
      B(7, 16, 15, 7, 16, 18, pe2); B(9, 16, 15, 9, 16, 18, pe2); set(7, 16, 18, '#3a2e25'); set(9, 16, 18, '#3a2e25'); // orelhonas
      B(8, 14, 13, 8, 16, 14, '#3a2e25');                                           // crina
      // caçuás dos dois lados
      for (const x0 of [3, 11]) B(x0, 6, 5, x0 + 2, 12, 9, (x, y, z) => (y + z) % 2 ? '#c99a4f' : '#a87a35');
      bolsa(set, 11, 7, 10, 13, 11, 12);
      B(7, 6, 11, 9, 11, 11, (x, y) => (x + y) % 3 ? P.rosa : P.amarelo);          // pano de chita na sela
      gente(t, 6, oy + 2, oz, spec, 'y');
    }
    let w = t;
    const assento = [8, oy + 2 + (tipo === 'jegue' ? 2 : 0), oz];
    if (dir[0] === '-') {
      assento[1] = NYm - assento[1];
      w = World(NXm, NYm, NZm);
      for (let z = 0; z < NZm; z++) for (let y = 0; y < NYm; y++) for (let x = 0; x < NXm; x++) {
        const i = t.I(x, y, z); if (!t.col[i]) continue;
        const j = w.I(x, NYm - 1 - y, z); w.col[j] = t.col[i]; w.emi[j] = t.emi[i];
      }
    }
    w.lamps = [{ p: [15, 20, 24], r: 26, c: [1, 0.86, 0.62], i: 1.1 }];
    let sx = 0, sy = 0, n = 0;
    for (let y = 0; y < NYm; y++) for (let x = 0; x < NXm; x++) if (w.col[w.I(x, y, 0)]) { sx += x + 0.5; sy += y + 0.5; n++; }
    w.pe = [sx / n, sy / n]; w.assento = assento;
    faces(w);
    return (cacheMont[key] = w);
  }

  // a bodega vista da rua (a cena do guia visual), sem a Dona Socorro fixa na porta
  let FORA = null;
  let FORAO = null;
  function fora(up) {
    if (NEG !== 'barraca' && up && up.andar) { const b = fora(); return foraComAndar(b); }
    if (NEG === 'barraca') { if (!FORAO) { FORAO = VF.scene('orla'); VF.faces(FORAO); } return FORAO; }
    if (FORA) return FORA;
    const w = VF.scene('bodega');
    const tira = (x, y, z) => { const i = w.I(x, y, z); w.col[i] = 0; w.emi[i] = 0; };
    const toldo = new Set([P.rosa, P.plastico].map(h => parseInt(h.slice(1), 16) | 0x1000000));
    for (let z = 2; z <= 15; z++) for (let y = 26; y <= 38; y++) for (let x = 51; x <= 58; x++) {
      const i = w.I(x, y, z); if (!w.col[i]) continue;
      if (x <= 53 && z >= 9 && z <= 11 && toldo.has(w.col[i])) continue;
      tira(x, y, z);
    }
    // o Caramelo antigo da esquina sai: o novo (gente3d.js) é desenhado à parte
    for (let z = 2; z <= 5; z++) for (let y = 50; y <= 52; y++) for (let x = 46; x <= 56; x++) tira(x, y, z);
    w.cache = {}; VF.faces(w);
    FORA = w; pintaNome(NOME_F); return FORA;
  }
  // o nome da loja pintado em voxel nas duas placas amarelas da fachada (como era no guia visual)
  let NOME_B = 'BARRACA', NOME_F = 'MERCADINHO', NOME_OK = true, NOME_PINT = null;
  function divide(nome) {
    const ws = nome.toUpperCase().replace(/[^A-Z0-9ÁÉÍÓÚÂÊÔÃÕÇÀ!&'.\- ]/g, '').split(/\s+/).filter(Boolean), MAX = 40;
    if (!ws.length) return null;
    if (VF.textW(ws.join(' ')) <= MAX) return [null, ws.join(' ')];
    for (let k = ws.length - 1; k >= 1; k--) { const a = ws.slice(0, k).join(' '), b = ws.slice(k).join(' '); if (VF.textW(a) <= MAX && VF.textW(b) <= MAX) return [a, b]; }
    return null;
  }
  function pintaNome(nome) {
    NOME_F = nome || 'MERCADINHO'; NOME_OK = !!divide(NOME_F);
    if (!FORA || NOME_PINT === NOME_F) return NOME_OK;
    const w = FORA, P = VF.P, par = divide(NOME_F);
    NOME_PINT = NOME_F; NOME_OK = !!par;
    const frente = par ? (par[0] || 'MERCADINHO') : 'MERCADINHO', lado = par ? par[1] : '';
    w.box(6, 47, 12, 47, 47, 19, P.amarelo); w.box(49, 6, 12, 49, 45, 19, P.amarelo);
    const o1 = Math.floor((42 - VF.textW(frente)) / 2), o2 = Math.floor((40 - VF.textW(lado)) / 2);
    VF.text(frente, 17, (c, z) => w.set(6 + o1 + c, 47, z, P.vermelho));
    if (lado) VF.text(lado, 17, (c, z) => w.set(49, 45 - o2 - c, z, P.vermelho));
    w.cache = {}; VF.faces(w);
    return NOME_OK;
  }

  return { pintaNome, nomeBarraca: n => { NOME_B = n || 'BARRACA'; },  FX, FY, NX, NY, NZ, OY, NYA, L, C, setNeg, base, anexo, fora, camadaBalcao, camadaVaga, camadaGondola, icone, iconeMaq, iconeMel, modelo, montado, gente };
})();
