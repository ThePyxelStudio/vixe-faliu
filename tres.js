// Vixe, Faliu! · motor 3D (Three.js r128)
// Os mundos continuam sendo montados em voxel (engine.js / cena.js); aqui eles viram malha
// com sombra nos cantos (AO), luz de verdade e câmera ortográfica que gira e dá zoom.
// Convenção: voxel (x, y, z) com z para cima vira three (x, z, -y).
// O desenho final é espelhado na horizontal, igual ao motor antigo (o letreiro lê certo).
const T3D = (() => {
  const lin = c => Math.pow(c / 255, 2.2);
  const AOF = [0.52, 0.7, 0.85, 1];
  const DIRS = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]];

  // corte: paredes altas de uma sala somem quando ficam entre a câmera e o miolo da sala
  // bits: 1 = lado -x, 2 = lado -y, 4 = lado +x, 8 = lado +y
  function lado(w, x, y, z) {
    if (w.ladoFn) return w.ladoFn(x, y, z);
    const s = w.sala; if (!s || z < s.z) return 0;
    if (s.tudo) return s.tudo;
    let m = 0;
    if (x <= s.x0 + 1 && y >= s.y0 && y <= s.y1) m |= 1;
    if (y <= s.y0 + 1 && x >= s.x0 && x <= s.x1) m |= 2;
    if (s.x1 != null && x >= s.x1 - 1 && x <= s.x1 && y >= s.y0 && y <= s.y1 && s.altoX) m |= 4;
    return m;
  }
  // monta a geometria de um mundo voxel: separa por grupo de corte e por emissivo
  function malha(w) {
    const { NX, NY, NZ, col, emi, I, solid } = w;
    const G = {}, TOP = new Map();
    const S = (x, y, z) => solid(x, y, z) ? 1 : 0;
    for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const i = I(x, y, z); if (!col[i]) continue;
      const c = col[i] & 0xffffff, e = emi[i] ? 1 : 0, r = lin(c >> 16 & 255), gg = lin(c >> 8 & 255), b = lin(c & 255);
      const k = lado(w, x, y, z) * 2 + e;
      for (const [n, u, v] of DIRS) {
        const nx = x + n[0], ny = y + n[1], nz = z + n[2];
        if (nz < 0 || S(nx, ny, nz)) continue;
        // topo sem nada em volta: junta em faixas ao longo de x (o chão vira poucas tiras em vez de milhares de quadrados)
        if (n[2] === 1 && !S(x - 1, y, z + 1) && !S(x + 1, y, z + 1) && !S(x, y - 1, z + 1) && !S(x, y + 1, z + 1) && !S(x - 1, y - 1, z + 1) && !S(x + 1, y - 1, z + 1) && !S(x - 1, y + 1, z + 1) && !S(x + 1, y + 1, z + 1)) {
          const kk = z + ',' + y + ',' + k + ',' + c; let lst = TOP.get(kk); if (!lst) TOP.set(kk, lst = []); lst.push(x); continue;
        }
        const g = G[k] || (G[k] = { P: [], C: [], N: [], IX: [] });
        const base = g.P.length / 3, ao = [];
        for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const s1 = S(nx + su * u[0], ny + su * u[1], nz + su * u[2]), s2 = S(nx + sv * v[0], ny + sv * v[1], nz + sv * v[2]);
          const cc = S(nx + su * u[0] + sv * v[0], ny + su * u[1] + sv * v[1], nz + su * u[2] + sv * v[2]);
          const a = AOF[s1 && s2 ? 0 : 3 - s1 - s2 - cc]; ao.push(a);
          const px = x + 0.5 + n[0] * 0.5 + (su * u[0] + sv * v[0]) * 0.5, py = y + 0.5 + n[1] * 0.5 + (su * u[1] + sv * v[1]) * 0.5, pz = z + 0.5 + n[2] * 0.5 + (su * u[2] + sv * v[2]) * 0.5;
          g.P.push(px, pz, -py); g.C.push(r * a, gg * a, b * a); g.N.push(n[0], n[2], -n[1]);
        }
        if (ao[0] + ao[2] >= ao[1] + ao[3]) g.IX.push(base, base + 1, base + 2, base, base + 2, base + 3);
        else g.IX.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
      }
    }
    for (const [kk, xs] of TOP) {
      const [z, y, k, c] = kk.split(',').map(Number), e = k & 1, r = lin(c >> 16 & 255), gg = lin(c >> 8 & 255), b = lin(c & 255);
      const g = G[k] || (G[k] = { P: [], C: [], N: [], IX: [] });
      xs.sort((a, b2) => a - b2);
      for (let i = 0; i < xs.length;) {
        let j = i; while (j + 1 < xs.length && xs[j + 1] === xs[j] + 1) j++;
        const x0 = xs[i], x1 = xs[j] + 1, base = g.P.length / 3, zt = z + 1;
        for (const [px, py] of [[x0, y], [x1, y], [x1, y + 1], [x0, y + 1]]) { g.P.push(px, zt, -py); g.C.push(r, gg, b); g.N.push(0, 1, 0); }
        g.IX.push(base, base + 1, base + 2, base, base + 2, base + 3);
        i = j + 1;
      }
    }
    const out = [];
    for (const k in G) {
      const g = G[k], geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(g.P, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(g.C, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.N, 3));
      geo.setIndex(g.P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(g.IX, 1) : new THREE.Uint16BufferAttribute(g.IX, 1));
      geo.computeBoundingSphere();
      out.push({ geo, lado: k >> 1, emi: k & 1 });
    }
    return out;
  }

  // ===== luz de cada hora =====
  // sol em coordenadas de voxel (x, y, z), como nos presets do motor antigo
  const LUZ = {
    manha: { sol: [-0.6, 0.9, 0.8], cor: [1, 0.87, 0.72], i: 1.55, ceu: [0.75, 0.87, 1], chao: [0.88, 0.72, 0.56], hi: 0.5, lamp: 0, exp: 1.05 },
    meio: { sol: [-0.35, 0.6, 1.5], cor: [1, 0.97, 0.9], i: 1.6, ceu: [0.75, 0.88, 1], chao: [0.8, 0.72, 0.6], hi: 0.55, lamp: 0, exp: 1.05 },
    tarde: { sol: [0.9, 0.45, 0.7], cor: [1, 0.66, 0.38], i: 1.7, ceu: [1, 0.8, 0.6], chao: [0.55, 0.42, 0.6], hi: 0.42, lamp: 0.35, exp: 1.08 },
    noite: { sol: [-0.3, 0.6, 1.2], cor: [0.55, 0.6, 0.95], i: 0.24, ceu: [0.34, 0.33, 0.52], chao: [0.32, 0.2, 0.13], hi: 0.48, lamp: 1, exp: 1.16 }
  };
  const NL = 8;   // luzes de lâmpada fixas (mudar o número obrigaria a recompilar o material)

  let R = null, glc = null, sc, cam, sol, hemi, pontos = [], mat, matE, matEN;
  let quadroN = 0, ok = false;
  const vivos = new Map();   // mundo → { grupo, usado }
  const luzAt = { ...JSON.parse(JSON.stringify(LUZ.meio)) };
  let luzAlvo = 'meio';
  const camEst = { az: Math.PI / 4, azAlvo: Math.PI / 4, el: Math.PI / 6, zoom: 1, zoomAlvo: 1, pan: [0, 0, 0], panAlvo: [0, 0, 0], alvo: [22, 20, 6], alvoAlvo: [22, 20, 6], raio: 40 };
  let qualidade = 'alta';

  function init() {
    if (R) return true;
    if (typeof THREE === 'undefined') return false;
    glc = document.createElement('canvas');
    try { R = new THREE.WebGLRenderer({ canvas: glc, antialias: false, alpha: true, preserveDrawingBuffer: true }); }
    catch (e) { console.warn('sem WebGL', e); R = null; return false; }
    R.setPixelRatio(1); R.setClearColor(0x000000, 0);
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    sc = new THREE.Scene();
    cam = new THREE.OrthographicCamera(-10, 10, 10, -10, -500, 500);
    mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    matE = new THREE.MeshLambertMaterial({ vertexColors: true });
    matEN = new THREE.MeshBasicMaterial({ vertexColors: true });
    sol = new THREE.DirectionalLight(0xffffff, 1); sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.3; sol.shadow.radius = 3;
    const cs = sol.shadow.camera; cs.near = 1; cs.far = 600;
    sc.add(sol); sc.add(sol.target);
    hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.5); sc.add(hemi);
    for (let i = 0; i < NL; i++) { const p = new THREE.PointLight(0xffc477, 0, 30, 2); p.position.set(0, -999, 0); sc.add(p); pontos.push(p); }
    ok = true; return true;
  }
  function setQualidade(q) {
    qualidade = q; if (!R) return;
    const alta = q === 'alta';
    R.shadowMap.type = alta ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    sol.shadow.mapSize.set(alta ? 2048 : 1024, alta ? 2048 : 1024);
    if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; }
    mat.needsUpdate = matE.needsUpdate = true;
  }

  // ===== a cada quadro: o jogo diz o que está na cena (como antes, com drawImage) =====
  let lampsQuadro = [], bbQuadro = null;
  function comeca(dt) { quadroN++; lampsQuadro = []; bbQuadro = null; if (dt != null) { dtQ = dt; relo += dt; } }
  // poe(mundo, [x, y, z] de deslocamento em voxel, opções) → devolve o retângulo na tela [x, y, l, a]
  function poe(w, d, o) {
    if (!ok) return null;
    let v = vivos.get(w);
    if (!v) {
      const grupo = new THREE.Group();
      for (const p of malha(w)) {
        const m = new THREE.Mesh(p.geo, p.emi ? matE : mat);
        m.castShadow = true; m.receiveShadow = !(o && o.semSombra);
        m.userData = p; grupo.add(m);
      }
      sc.add(grupo);
      v = { grupo, usado: 0, w }; vivos.set(w, v);
    }
    v.usado = quadroN; v.grupo.visible = true;
    const dz = d[2] || 0;
    v.grupo.position.set(d[0], dz, -d[1]);
    if (o && o.lamps !== false && w.lamps && w.lamps.length) for (const l of w.lamps) lampsQuadro.push({ p: [l.p[0] + d[0], l.p[1] + d[1], l.p[2] + dz], r: l.r, c: l.c, i: l.i });
    if (o && o.cena) {
      const b = [d[0], d[1], dz, d[0] + w.NX, d[1] + w.NY, dz + w.NZ];
      bbQuadro = bbQuadro ? [Math.min(bbQuadro[0], b[0]), Math.min(bbQuadro[1], b[1]), Math.min(bbQuadro[2], b[2]), Math.max(bbQuadro[3], b[3]), Math.max(bbQuadro[4], b[4]), Math.max(bbQuadro[5], b[5])] : b;
    }
    v.d = d;
    return o && o.ret ? retangulo(w, d) : null;
  }
  function esquece(w) { const v = vivos.get(w); if (!v) return; sc.remove(v.grupo); v.grupo.children.forEach(m => m.geometry.dispose()); vivos.delete(w); }


  // ===== gente: figuras com partes (corpo, braços, pernas) que se mexem =====
  const figGeo = new Map(), figs = new Map();
  const C0 = [2, 0.5, 0];   // meio dos pés no modelo de 10 cm
  let dtQ = 0.016, relo = 0;
  function geoFig(chave, construir) {
    let g = figGeo.get(chave);
    if (!g) {
      const d = construir(); g = { partes: {}, alto: d.alto };
      for (const pt in d.partes) { const p = d.partes[pt]; g.partes[pt] = { geos: malha(p.w), o: p.o, piv: p.piv }; }
      figGeo.set(chave, g);
    }
    g.usado = quadroN; return g;
  }
  function montaFig(g) {
    const root = new THREE.Group(), dentro = new THREE.Group(); dentro.scale.setScalar(0.5); root.add(dentro);
    const piv = {};
    for (const pt in g.partes) {
      const p = g.partes[pt], pg = new THREE.Group();
      pg.position.set(p.piv[0] - C0[0], p.piv[2] - C0[2], -(p.piv[1] - C0[1]));
      for (const q of p.geos) {
        const m = new THREE.Mesh(q.geo, mat); m.castShadow = true; m.receiveShadow = true;
        m.position.set(p.o[0] - p.piv[0], p.o[2] - p.piv[2], -(p.o[1] - p.piv[1])); pg.add(m);
      }
      dentro.add(pg); piv[pt] = pg;
    }
    return { root, dentro, piv };
  }
  // retrato de uma pessoa para a interface (cartas, álbum, criação): mesma luz e AO da cena
  let scR = null, camR = null;
  function retrato(chave, construir, ang, px, elev) {
    if (!ok) return null;
    if (!scR) {
      scR = new THREE.Scene(); camR = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
      const h = new THREE.HemisphereLight(0xcfe6ff, 0xc9a98a, 0.62); scR.add(h);
      const d = new THREE.DirectionalLight(0xfff2e0, 1.25); d.position.set(-0.35, 1.5, -0.6); scR.add(d);
      const d2 = new THREE.DirectionalLight(0xffe0c0, 0.35); d2.position.set(1, 0.4, -1); scR.add(d2);
    }
    const g = geoFig(chave, construir), f = montaFig(g);
    f.root.rotation.y = ang || 0; scR.add(f.root); f.root.updateMatrixWorld(true);
    const az = Math.PI / 4, el = elev != null ? elev : Math.PI / 6, c = Math.cos(el);
    camR.position.set(Math.cos(az) * c * 50, Math.sin(el) * 50, -Math.sin(az) * c * 50); camR.up.set(0, 1, 0); camR.lookAt(0, 0, 0); camR.updateMatrixWorld();
    const bb = new THREE.Box3().setFromObject(f.root), inv = camR.matrixWorldInverse, v = new THREE.Vector3();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const X of [bb.min.x, bb.max.x]) for (const Y of [bb.min.y, bb.max.y]) for (const Z of [bb.min.z, bb.max.z]) { v.set(X, Y, Z).applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const m = 0.4; x0 -= m; x1 += m; y0 -= m; y1 += m;
    camR.left = x0; camR.right = x1; camR.top = y1; camR.bottom = y0; camR.updateProjectionMatrix();
    const W = Math.ceil((x1 - x0) * px), H = Math.ceil((y1 - y0) * px);
    const exp = R.toneMappingExposure; R.toneMappingExposure = 1.05;
    R.setSize(W, H, false); R.setClearColor(0x000000, 0); R.render(scR, camR); R.toneMappingExposure = exp;
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const o = out.getContext('2d'); o.translate(W, 0); o.scale(-1, 1); o.drawImage(glc, 0, 0, W, H, 0, 0, W, H);
    scR.remove(f.root);
    return out;
  }
  function figura(dono, chave, construir, pos, ang, pose) {
    if (!ok) return null;
    let f = figs.get(dono);
    if (f && f.chave !== chave) { sc.remove(f.root); figs.delete(dono); f = null; }
    const g = geoFig(chave, construir);
    if (!f) {
      const { root, dentro, piv } = montaFig(g);
      sc.add(root);
      f = { root, dentro, piv, chave, yaw: ang, fase: 0, amp: 0, leva: 0, semente: Math.random() * 6 };
      figs.set(dono, f);
    }
    f.usado = quadroN; f.root.visible = true;
    f.root.position.set(pos[0], pos[2] || 0, -pos[1]);
    // vira devagar pelo caminho mais curto
    let d = ang - f.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); f.yaw += d * (1 - Math.exp(-dtQ * 14));
    f.root.rotation.y = f.yaw;
    const anda = pose && pose.anda;
    f.amp += ((anda ? 1 : 0) - f.amp) * (1 - Math.exp(-dtQ * 10));
    f.fase += dtQ * (pose && pose.ritmo || 11) * (anda ? 1 : 0.3);
    f.leva += ((pose && pose.leva ? 1 : 0) - f.leva) * (1 - Math.exp(-dtQ * 10));
    const a = Math.sin(f.fase) * 0.62 * f.amp, sen = pose && pose.sentado;
    if (sen) {
      // sentado: pernas para a frente (pedalando na bicicleta), braços no guidão; no jegue, pernas abertas
      const ped = sen === 'bicicleta' ? Math.sin(f.fase) * 0.4 * f.amp : 0, abre = sen === 'jegue' ? 0.45 : 0.08;
      if (f.piv.pE) { f.piv.pE.rotation.z = 1.25 + ped; f.piv.pE.rotation.x = -abre; }
      if (f.piv.pD) { f.piv.pD.rotation.z = 1.25 - ped; f.piv.pD.rotation.x = abre; }
      if (f.piv.bE) { f.piv.bE.rotation.z = 1.0; f.piv.bE.rotation.x = 0; }
      if (f.piv.bD) { f.piv.bD.rotation.z = 1.0; f.piv.bD.rotation.x = 0; }
    } else {
      if (f.piv.pE) { f.piv.pE.rotation.z = a; f.piv.pE.rotation.x = 0; }
      if (f.piv.pD) { f.piv.pD.rotation.z = -a; f.piv.pD.rotation.x = 0; }
      const br = -a * 0.75, sobe = f.leva * 2.75;
      if (f.piv.bE) { f.piv.bE.rotation.z = br * (1 - f.leva) + sobe; f.piv.bE.rotation.x = -f.leva * 0.25; }
      if (f.piv.bD) { f.piv.bD.rotation.z = -br * (1 - f.leva) + sobe; f.piv.bD.rotation.x = f.leva * 0.25; }
    }
    const resp = Math.sin(relo * 2.2 + f.semente) * 0.06 * (1 - f.amp);
    f.dentro.position.y = sen ? 0 : Math.abs(Math.sin(f.fase)) * 0.35 * f.amp + resp;
    if (f.piv.corpo && f.piv.pE) f.piv.corpo.rotation.z = -0.06 * f.amp;
    // bicho: rabo abana, cabeça olha em volta
    if (f.piv.rabo) f.piv.rabo.rotation.y = Math.sin(relo * (pose && pose.feliz ? 16 : 6) + f.semente) * (pose && pose.feliz ? 0.7 : 0.35);
    if (f.piv.cab) { f.piv.cab.rotation.y = Math.sin(relo * 0.5 + f.semente) * 0.35; f.piv.cab.rotation.z = pose && pose.dorme ? -0.5 : Math.sin(relo * 0.8) * 0.05; }
    return retFig(pos, g.alto * 0.5);
  }
  function retFig(pos, alto) {
    const W = glc.width, H = glc.height, z = pos[2] || 0;
    const [ax, ay] = tela(pos[0], pos[1], z + alto, W, H), [, by] = tela(pos[0], pos[1], z, W, H), l = escala(W) * 6;
    return [ax - l / 2, ay, l, by - ay];
  }


  // ===== uma segunda vista (o mapa do bairro): cena, luz e câmera próprias, mesmo renderizador =====
  function novaVista(opt) {
    opt = opt || {};
    let sc2, cam2, sol2, grupo = null, mundo = null, bb = null, preparado = false;
    const st = { az: Math.PI / 4, azAlvo: Math.PI / 4, el: Math.PI / 6, zoom: 1, zoomAlvo: 1, pan: [0, 0, 0], panAlvo: [0, 0, 0] };
    const v3 = new THREE.Vector3();
    function prepara() {
      if (preparado || !init()) return preparado; preparado = true;
      sc2 = new THREE.Scene(); cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 500);
      sc2.add(new THREE.HemisphereLight(0xcfe6ff, 0xc9a98a, 0.6));
      sol2 = new THREE.DirectionalLight(0xfff0dc, 1.35); sol2.castShadow = true; sol2.shadow.mapSize.set(2048, 2048); sol2.shadow.bias = -0.0005; sol2.shadow.normalBias = 0.25; sol2.shadow.radius = 2;
      sc2.add(sol2); sc2.add(sol2.target);
      return true;
    }
    function usa(w) {
      if (!prepara() || mundo === w) return;
      if (grupo) sc2.remove(grupo);
      grupo = new THREE.Group();
      for (const p of malha(w)) { const m = new THREE.Mesh(p.geo, p.emi ? matEN : mat); m.castShadow = m.receiveShadow = true; grupo.add(m); }
      sc2.add(grupo); mundo = w;
      bb = [0, 0, 0, w.NX, w.NY, w.NZ * 0.6];
      const cx = w.NX / 2, cy = w.NY / 2, r = Math.hypot(w.NX, w.NY) / 2 + 4, d = [-0.4, 0.75, 1.1], n = Math.hypot(...d);
      sol2.position.set(cx + d[0] / n * 200, d[2] / n * 200, -(cy + d[1] / n * 200)); sol2.target.position.set(cx, 0, -cy);
      const cs = sol2.shadow.camera; cs.left = -r; cs.right = r; cs.top = r; cs.bottom = -r; cs.near = 1; cs.far = 600; cs.updateProjectionMatrix();
    }
    function dir() { const c = Math.cos(st.el); return [Math.cos(st.az) * c, Math.sin(st.az) * c, Math.sin(st.el)]; }
    function raioPara(W, H) {
      const [dx, dy] = dir(), rx = -dy, ry = dx, n = Math.hypot(rx, ry), up = [-Math.sin(st.el) * Math.cos(st.az), -Math.sin(st.el) * Math.sin(st.az), Math.cos(st.el)];
      let lo = 1e9, hi = -1e9, vlo = 1e9, vhi = -1e9;
      for (const x of [bb[0], bb[3]]) for (const y of [bb[1], bb[4]]) for (const z of [bb[2], bb[5]]) { const h = (x * rx + y * ry) / n; lo = Math.min(lo, h); hi = Math.max(hi, h); const v = x * up[0] + y * up[1] + z * up[2]; vlo = Math.min(vlo, v); vhi = Math.max(vhi, v); }
      return Math.max((hi - lo) / 2, (vhi - vlo) / 2 * W / H) * 1.02;
    }
    let raio = 40;
    function posiciona(W, H) {
      const [dx, dy, dz] = dir(), a = [(bb[0] + bb[3]) / 2 + st.pan[0], (bb[1] + bb[4]) / 2 + st.pan[1], bb[5] * 0.3 + st.pan[2]], D = 200;
      cam2.position.set(a[0] + dx * D, a[2] + dz * D, -(a[1] + dy * D)); cam2.up.set(0, 1, 0); cam2.lookAt(a[0], a[2], -a[1]);
      raio = raioPara(W, H); const meia = raio / st.zoom;
      cam2.left = -meia; cam2.right = meia; cam2.top = meia * H / W; cam2.bottom = -meia * H / W; cam2.updateProjectionMatrix(); cam2.updateMatrixWorld();
    }
    function desenha(cv, dt) {
      if (!mundo || !cv) return;
      const k = 1 - Math.exp(-(dt || 0.016) * 9);
      st.az += (st.azAlvo - st.az) * k; st.zoom += (st.zoomAlvo - st.zoom) * k;
      for (let i = 0; i < 3; i++) st.pan[i] += (st.panAlvo[i] - st.pan[i]) * k;
      const W = cv.width, H = cv.height; posiciona(W, H);
      const exp = R.toneMappingExposure; R.toneMappingExposure = 1.05;
      R.setSize(W, H, false); R.render(sc2, cam2); R.toneMappingExposure = exp;
      const c = cv.getContext('2d'); c.clearRect(0, 0, W, H); c.save(); c.translate(W, 0); c.scale(-1, 1); c.drawImage(glc, 0, 0, W, H, 0, 0, W, H); c.restore();
    }
    function tela(x, y, z, W, H) { v3.set(x, z, -y).project(cam2); return [W - (v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z]; }
    function eixos2() { const e = cam2.matrixWorld.elements; return [[-e[0], e[2], -e[1]], [e[4], -e[6], e[5]]]; }
    function zoomEm(f, u, v, W, H) {
      const z0 = st.zoomAlvo; st.zoomAlvo = Math.min(4, Math.max(0.8, z0 * f)); const z1 = st.zoomAlvo;
      if (z1 <= 1.01) { st.panAlvo = [0, 0, 0]; return; }
      const [r, up] = eixos2(), meia = raio / z0, ox = (2 * u - 1) * meia, oy = (1 - 2 * v) * meia * H / W, kk = 1 - z0 / z1;
      for (let i = 0; i < 3; i++) st.panAlvo[i] += (r[i] * ox + up[i] * oy) * kk;
    }
    function arrasta(dx, dy, W) {
      if (st.zoomAlvo <= 1.01) return;
      const [r, up] = eixos2(), k = 2 * raio / st.zoom / W;
      for (let i = 0; i < 3; i++) { const d = (-r[i] * dx + up[i] * dy) * k; st.panAlvo[i] += d; st.pan[i] += d; }
    }
    // enquadra(pts, W, H, folga): zoom e centro para que esses pontos encham a tela (o mapa do celular, que não se mexe)
    function enquadra(pts, W, H, folga = 0.25, sobe = 0) {
      if (!bb || !pts.length) return;
      const [dx, dy] = dir(), n = Math.hypot(dx, dy), rx = -dy / n, ry = dx / n, up = [-Math.sin(st.el) * Math.cos(st.az), -Math.sin(st.el) * Math.sin(st.az), Math.cos(st.el)];
      const hh = ([x, y]) => x * rx + y * ry, vv = ([x, y, z]) => x * up[0] + y * up[1] + z * up[2];
      let hl = 1e9, hr = -1e9, vl = 1e9, vr = -1e9;
      for (const p of pts) { const h = hh(p), v = vv(p); hl = Math.min(hl, h); hr = Math.max(hr, h); vl = Math.min(vl, v); vr = Math.max(vr, v); }
      const r0 = raioPara(W, H), hw = Math.max(4, (hr - hl) / 2) * (1 + folga), hv = Math.max(4, (vr - vl) / 2) * (1 + folga);
      const z = Math.min(4, Math.max(1, Math.min(r0 / hw, r0 * H / W / hv)));
      const A0 = [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2, bb[5] * 0.3], dh = (hl + hr) / 2 - hh(A0), dv = (vl + vr) / 2 + sobe * hv - vv(A0);
      const pan = [-rx * dh + up[0] * dv, -ry * dh + up[1] * dv, up[2] * dv];
      st.zoom = st.zoomAlvo = z; st.pan = pan.slice(); st.panAlvo = pan.slice();
    }
    return { usa, desenha, tela, zoomEm, arrasta, enquadra, gira: p => { st.azAlvo += p; }, giraLivre: d => { st.azAlvo += d; st.az += d; }, normal: () => { st.azAlvo = Math.PI / 4 + Math.round((st.azAlvo - Math.PI / 4) / (2 * Math.PI)) * 2 * Math.PI; st.zoomAlvo = 1; st.panAlvo = [0, 0, 0]; }, st };
  }

  // ===== câmera =====
  const V = new THREE.Vector3();
  function dirCam() { const c = Math.cos(camEst.el); return [Math.cos(camEst.az) * c, Math.sin(camEst.az) * c, Math.sin(camEst.el)]; }
  function posCam(W, H) {
    const [dx, dy, dz] = dirCam(), p = camEst.pan, a = [camEst.alvo[0] + p[0], camEst.alvo[1] + p[1], camEst.alvo[2] + p[2]], D = 200;
    cam.position.set(a[0] + dx * D, a[2] + dz * D, -(a[1] + dy * D));
    cam.up.set(0, 1, 0); cam.lookAt(a[0], a[2], -a[1]);
    const meia = camEst.raio / camEst.zoom, asp = W / H;
    cam.left = -meia; cam.right = meia; cam.top = meia / asp; cam.bottom = -meia / asp;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  // quanto da cena cabe: mede a caixa da cena na direção da câmera de agora
  function enquadra(bb, W, H, folga) {
    const [dx, dy] = dirCam(), rx = -dy, ry = dx, n = Math.hypot(rx, ry);
    let lo = 1e9, hi = -1e9, vlo = 1e9, vhi = -1e9;
    const up = [-Math.sin(camEst.el) * dx / Math.cos(camEst.el), -Math.sin(camEst.el) * dy / Math.cos(camEst.el), Math.cos(camEst.el)];
    for (const x of [bb[0], bb[3]]) for (const y of [bb[1], bb[4]]) for (const z of [bb[2], bb[5]]) {
      const h = (x * rx + y * ry) / n; lo = Math.min(lo, h); hi = Math.max(hi, h);
      const v = x * up[0] + y * up[1] + z * up[2]; vlo = Math.min(vlo, v); vhi = Math.max(vhi, v);
    }
    const asp = W / H, meiaW = (hi - lo) / 2, meiaH = (vhi - vlo) / 2;
    return Math.max(meiaW, meiaH * asp) * (folga || 1);
  }
  function mira(alvo, raio, ja) { camEst.alvoAlvo = alvo.slice(); camEst.raioAlvo = raio; if (ja) { camEst.alvo = alvo.slice(); camEst.raio = raio; } }
  function gira(passo) { camEst.azAlvo += passo; }
  function giraLivre(da) { camEst.azAlvo += da; camEst.az += da; }
  function zoom(f) { camEst.zoomAlvo = Math.min(3.2, Math.max(0.4, camEst.zoomAlvo * f)); if (camEst.zoomAlvo <= 1.01) camEst.panAlvo = [0, 0, 0]; }
  // eixos da tela em voxel (direita já espelhada, como o desenho final)
  function eixos() {
    const e = cam.matrixWorld.elements, r = [-e[0], e[2], -e[1]], u = [e[4], -e[6], e[5]];
    return [r, u];
  }
  // zoom puxando para onde o mouse está (u, v de 0 a 1 no canvas)
  function zoomEm(f, u, v, W, H) {
    const z0 = camEst.zoomAlvo; zoom(f); const z1 = camEst.zoomAlvo; if (z1 <= 1.01) return;
    const [r, up] = eixos(), meia = camEst.raio / z0, asp = W / H;
    const ox = (2 * u - 1) * meia, oy = (1 - 2 * v) * meia / asp, k = 1 - z0 / z1;
    for (let i = 0; i < 3; i++) camEst.panAlvo[i] += (r[i] * ox + up[i] * oy) * k;
  }
  // arrastar a cena (em pixels do canvas)
  function arrasta(dx, dy, W) {
    if (camEst.zoomAlvo <= 1.01) return;
    const [r, up] = eixos(), k = 2 * camEst.raio / camEst.zoom / W;
    for (let i = 0; i < 3; i++) { const d = (-r[i] * dx + up[i] * dy) * k; camEst.panAlvo[i] += d; camEst.pan[i] += d; }
  }
  function anda(dt) {
    const k = 1 - Math.exp(-dt * 9);
    camEst.az += (camEst.azAlvo - camEst.az) * k;
    camEst.zoom += (camEst.zoomAlvo - camEst.zoom) * k;
    for (let i = 0; i < 3; i++) { camEst.alvo[i] += (camEst.alvoAlvo[i] - camEst.alvo[i]) * k; camEst.pan[i] += (camEst.panAlvo[i] - camEst.pan[i]) * k; }
    if (camEst.raioAlvo) camEst.raio += (camEst.raioAlvo - camEst.raio) * k;
  }
  // de onde a câmera olha, em voxel: lado -x/-y/+x/+y
  function corte() {
    const [dx, dy] = dirCam(), c = Math.cos(camEst.el); let m = 0;
    if (dx / c < -0.15) m |= 1; if (dy / c < -0.15) m |= 2; if (dx / c > 0.15) m |= 4; if (dy / c > 0.15) m |= 8;
    return m;
  }

  // ===== luz =====
  const mix = (a, b, k) => a + (b - a) * k;
  function luz(nome) { luzAlvo = nome; }
  function passaLuz(dt) {
    const L = LUZ[luzAlvo] || LUZ.meio, k = 1 - Math.exp(-dt * 2.2);
    for (const c of ['sol', 'cor', 'ceu', 'chao']) for (let i = 0; i < 3; i++) luzAt[c][i] = mix(luzAt[c][i], L[c][i], k);
    for (const c of ['i', 'hi', 'lamp', 'exp']) luzAt[c] = mix(luzAt[c], L[c], k);
  }
  function aplicaLuz(bb) {
    const L = luzAt, n = Math.hypot(...L.sol), d = L.sol.map(v => v / n);
    const cx = (bb[0] + bb[3]) / 2, cy = (bb[1] + bb[4]) / 2, r = Math.hypot(bb[3] - bb[0], bb[4] - bb[1], bb[5] - bb[2]) / 2 + 4;
    sol.position.set(cx + d[0] * 250, d[2] * 250, -(cy + d[1] * 250)); sol.target.position.set(cx, 0, -cy);
    const cs = sol.shadow.camera; cs.left = -r; cs.right = r; cs.top = r; cs.bottom = -r; cs.updateProjectionMatrix();
    sol.color.setRGB(...L.cor); sol.intensity = L.i;
    hemi.color.setRGB(...L.ceu); hemi.groundColor.setRGB(...L.chao); hemi.intensity = L.hi;
    R.toneMappingExposure = L.exp;
    // lâmpadas: sem repetir as que estão no mesmo lugar (cada camada antiga trazia as suas)
    const vistas = [], uniq = [];
    for (const l of lampsQuadro) { const k = l.p.map(v => Math.round(v)).join(','); if (vistas.includes(k)) continue; vistas.push(k); uniq.push(l); }
    uniq.sort((a, b) => b.i * b.r - a.i * a.r);
    pontos.forEach((p, i) => {
      const l = uniq[i];
      if (!l || L.lamp < 0.02) { p.intensity = 0; p.position.set(0, -999, 0); return; }
      p.position.set(l.p[0], l.p[2], -l.p[1]); p.color.setRGB(...(l.c || [1, 0.82, 0.5])); p.distance = l.r * 1.7; p.decay = l.d != null ? l.d : 2; p.intensity = L.lamp * l.i * 2.4;
    });
  }

  // ===== desenha =====
  let corteAt = 0;
  function desenha(dt, W, H) {
    if (!ok) return null;
    if (glc.width !== W || glc.height !== H) R.setSize(W, H, false);
    anda(dt); passaLuz(dt);
    // o que não apareceu neste quadro some; o que sumiu há muito tempo é jogado fora
    for (const [w, v] of vivos) {
      if (v.usado !== quadroN) { v.grupo.visible = false; if (quadroN - v.usado > 900) esquece(w); }
    }
    for (const [dono, f] of figs) if (f.usado !== quadroN) { f.root.visible = false; if (quadroN - f.usado > 240) { sc.remove(f.root); figs.delete(dono); } }
    for (const [k, g] of figGeo) if (quadroN - g.usado > 4000) { for (const pt in g.partes) g.partes[pt].geos.forEach(q => q.geo.dispose()); figGeo.delete(k); }
    posCam(W, H);
    const m = corte(); corteAt = m;
    const noite = luzAt.lamp > 0.6;
    for (const [, v] of vivos) if (v.grupo.visible) for (const ms of v.grupo.children) {
      const L = ms.userData.lado;
      ms.visible = L >= 16 ? !(v.w.corteFn && v.w.corteFn(L - 16, camEst.az)) : !(L & m);
      if (ms.userData.emi) ms.material = noite ? matEN : matE;
    }
    aplicaLuz(bbQuadro || [0, 0, 0, 60, 52, 30]);
    R.render(sc, cam);
    return glc;
  }
  // ===== da cena para a tela (pixels do canvas do jogo, já espelhado) =====
  function tela(x, y, z, W, H) {
    V.set(x, z, -y).project(cam);
    return [W - (V.x + 1) / 2 * W, (1 - V.y) / 2 * H];
  }
  // pixels de tela por voxel (na horizontal)
  function escala(W) { return W / (2 * camEst.raio / camEst.zoom); }
  function retangulo(w, d) {
    const W = glc.width, H = glc.height;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const x of [0, w.NX]) for (const y of [0, w.NY]) for (const z of [0, w.NZ]) {
      const [sx, sy] = tela(d[0] + x, d[1] + y, (d[2] || 0) + z, W, H);
      x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
    }
    return [x0, y0, x1 - x0, y1 - y0];
  }
  return {
    init, poe, figura, retrato, novaVista, comeca, zoomEm, arrasta, desenha, tela, escala, esquece, mira, gira, giraLivre, zoom, luz, enquadra, setQualidade,
    get info() { return R && R.info.render; }, get cam() { return camEst; }, get ok() { return ok; }, get corte() { return corteAt; }, LUZ,
    // pula a transição de luz (para testes e prints)
    ja(n) { const L = LUZ[n]; if (!L) return; luzAlvo = n; for (const c of ['sol', 'cor', 'ceu', 'chao']) luzAt[c] = L[c].slice(); for (const c of ['i', 'hi', 'lamp', 'exp']) luzAt[c] = L[c]; }
  };
})();
