// Vixe, Faliu! · som
// Efeitos feitos na hora com Web Audio (sem arquivo) e músicas em mp3 na pasta som/.
// Se um mp3 não existir, o jogo segue sem música.
const SOM = (() => {
  let ctx = null, mestre = null, sfxG = null, musG = null;
  const pref = (() => { try { return JSON.parse(localStorage.getItem('vixe-som') || '{}'); } catch (e) { return {}; } })();
  let musOn = pref.mus !== false, sfxOn = pref.sfx !== false, falaOn = pref.fala !== false, vm = pref.vm != null ? pref.vm : 1, vf = pref.vf != null ? pref.vf : 1;
  const guarda = () => { try { localStorage.setItem('vixe-som', JSON.stringify({ mus: musOn, sfx: sfxOn, fala: falaOn, vm, vf })); } catch (e) { } };

  function liga() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC(); mestre = ctx.createGain(); mestre.gain.value = 0.9; mestre.connect(ctx.destination);
    sfxG = ctx.createGain(); sfxG.gain.value = sfxOn ? 0.55 * vf : 0; sfxG.connect(mestre);
    musG = ctx.createGain(); musG.gain.value = 1; musG.connect(mestre);
    return true;
  }
  // o navegador só deixa tocar depois do primeiro toque do jogador
  const primeiro = () => { liga(); toca(atual); };
  window.addEventListener('pointerdown', primeiro, { once: true });
  window.addEventListener('keydown', primeiro, { once: true });

  // ===== blocos de síntese =====
  function tom(f, t0, dur, { tipo = 'triangle', vol = 0.3, ataque = 0.005, f2 = null, dest = null } = {}) {
    if (!ctx || !sfxOn) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || sfxG); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  let ruidoBuf = null;
  function ruido(t0, dur, { vol = 0.2, freq = 2000, q = 1, tipo = 'bandpass' } = {}) {
    if (!ctx || !sfxOn) return;
    if (!ruidoBuf) { ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruidoBuf; f.type = tipo; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(sfxG); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  const agora = () => ctx ? ctx.currentTime : 0;

  // ===== efeitos =====
  const fx = {
    bip() { const t = agora(); tom(2093, t, 0.09, { tipo: 'square', vol: 0.07 }); },
    clique() { const t = agora(); tom(1400, t, 0.05, { tipo: 'square', vol: 0.06 }); },
    aba() { const t = agora(); tom(880, t, 0.06, { vol: 0.12 }); tom(1320, t + 0.04, 0.07, { vol: 0.1 }); },
    moeda() { const t = agora(); tom(1900 + Math.random() * 300, t, 0.12, { tipo: 'sine', vol: 0.18 }); tom(2600 + Math.random() * 300, t + 0.03, 0.18, { tipo: 'sine', vol: 0.12 }); },
    nota() { const t = agora(); ruido(t, 0.12, { vol: 0.25, freq: 3500, q: 0.7 }); ruido(t + 0.06, 0.1, { vol: 0.15, freq: 5000, q: 0.7 }); },
    // registradora velha: gaveta batendo + sininho
    venda() {
      const t = agora();
      ruido(t, 0.08, { vol: 0.35, freq: 900, q: 2 }); tom(120, t, 0.12, { tipo: 'square', vol: 0.12, f2: 60 });
      tom(1568, t + 0.1, 0.9, { tipo: 'sine', vol: 0.22 }); tom(2093, t + 0.1, 0.7, { tipo: 'sine', vol: 0.12 }); tom(3136, t + 0.1, 0.4, { tipo: 'sine', vol: 0.05 });
    },
    fiado() { const t = agora(); ruido(t, 0.35, { vol: 0.12, freq: 2500, q: 3 }); tom(523, t + 0.05, 0.25, { vol: 0.12 }); tom(440, t + 0.2, 0.3, { vol: 0.12 }); },
    erro() { const t = agora(); tom(220, t, 0.14, { tipo: 'square', vol: 0.1 }); tom(185, t + 0.13, 0.2, { tipo: 'square', vol: 0.1 }); },
    // sininho da porta quando entra freguês
    porta() { const t = agora(); for (let i = 0; i < 3; i++) { tom(2349 + i * 40, t + i * 0.07, 0.5, { tipo: 'sine', vol: 0.09 }); tom(3520, t + i * 0.07, 0.25, { tipo: 'sine', vol: 0.04 }); } },
    // caixote do depósito na prateleira
    repor() { const t = agora(); tom(180, t, 0.09, { tipo: 'triangle', vol: 0.25, f2: 90 }); ruido(t, 0.06, { vol: 0.2, freq: 600, q: 1 }); tom(160, t + 0.12, 0.08, { tipo: 'triangle', vol: 0.18, f2: 80 }); },
    compra() { const t = agora(); [784, 988, 1175, 1568].forEach((f, i) => tom(f, t + i * 0.07, 0.25, { tipo: 'triangle', vol: 0.14 })); },
    reclama() { const t = agora(); tom(330, t, 0.25, { tipo: 'sawtooth', vol: 0.05, f2: 220 }); },
    galo() { const t = agora(); tom(700, t, 0.12, { tipo: 'sawtooth', vol: 0.05, f2: 900 }); tom(900, t + 0.13, 0.12, { tipo: 'sawtooth', vol: 0.05, f2: 1100 }); tom(1100, t + 0.27, 0.45, { tipo: 'sawtooth', vol: 0.05, f2: 700 }); },
    // celular tocando: notificação do app (plim-plim duas vezes)
    celular() { const t = agora(); for (let k = 0; k < 2; k++) { tom(1318, t + k * 0.42, 0.14, { tipo: 'sine', vol: 0.16 }); tom(1760, t + k * 0.42 + 0.12, 0.22, { tipo: 'sine', vol: 0.14 }); } },
    buzina() { const t = agora(); tom(392, t, 0.14, { tipo: 'square', vol: 0.07 }); tom(392, t + 0.2, 0.22, { tipo: 'square', vol: 0.07 }); tom(494, t + 0.2, 0.22, { tipo: 'square', vol: 0.04 }); },
    campainha() { const t = agora(); for (let k = 0; k < 2; k++) { tom(2637, t + k * 0.13, 0.25, { tipo: 'sine', vol: 0.1 }); tom(3951, t + k * 0.13, 0.15, { tipo: 'sine', vol: 0.05 }); } },
    // jegue: ióóón (hiii-hóóó)
    zurro() { const t = agora(); for (let k = 0; k < 2; k++) { tom(520, t + k * 0.55, 0.22, { tipo: 'sawtooth', vol: 0.05, f2: 760 }); tom(330, t + k * 0.55 + 0.22, 0.3, { tipo: 'sawtooth', vol: 0.06, f2: 180 }); } },
    entrega() { const t = agora(); [659, 880, 1109, 1319].forEach((f, i) => tom(f, t + i * 0.06, 0.3, { tipo: 'sine', vol: 0.13 })); },
    // ===== entradas dos momentos =====
    moedaRoda() { const t = agora(); for (let i = 0; i < 9; i++) tom(2200 + (i % 2) * 400, t + i * (0.09 - i * 0.006), 0.07, { tipo: 'sine', vol: 0.09 - i * 0.008 }); tom(1800, t + 0.6, 0.35, { tipo: 'sine', vol: 0.12 }); },
    assobio() { const t = agora(); tom(1400, t, 0.28, { tipo: 'sine', vol: 0.12, f2: 2100 }); tom(2000, t + 0.32, 0.4, { tipo: 'sine', vol: 0.12, f2: 1300 }); },
    carrinho() { const t = agora(); for (let i = 0; i < 3; i++) { tom(380 + i * 30, t + i * 0.18, 0.14, { tipo: 'sawtooth', vol: 0.04, f2: 520 }); ruido(t + i * 0.18, 0.08, { vol: 0.08, freq: 1800, q: 4 }); } },
    zabumba() { const t = agora(); [0, 0.18, 0.27, 0.45].forEach((d, i) => { tom(i % 2 ? 110 : 75, t + d, 0.22, { tipo: 'sine', vol: 0.35, f2: 45 }); ruido(t + d, 0.05, { vol: 0.12, freq: 400, q: 1 }); }); tom(3520, t + 0.5, 0.25, { tipo: 'triangle', vol: 0.06 }); },
    batida() { const t = agora(); ruido(t, 0.12, { vol: 0.5, freq: 300, q: 0.8 }); tom(90, t, 0.25, { tipo: 'square', vol: 0.15, f2: 40 }); ruido(t + 0.22, 0.1, { vol: 0.4, freq: 320, q: 0.8 }); tom(80, t + 0.22, 0.2, { tipo: 'square', vol: 0.12, f2: 40 }); },
    trovao() { const t = agora(); ruido(t, 1.4, { vol: 0.45, freq: 160, q: 0.6, tipo: 'lowpass' }); ruido(t + 0.1, 0.6, { vol: 0.25, freq: 500, q: 0.5 }); for (let i = 0; i < 20; i++) ruido(t + 0.3 + Math.random() * 1.2, 0.03, { vol: 0.05, freq: 4000, q: 2 }); },
    whoosh() { const t = agora(); ruido(t, 0.35, { vol: 0.22, freq: 900, q: 0.7 }); tom(300, t, 0.3, { tipo: 'sine', vol: 0.06, f2: 900 }); },
    fecha() { const t = agora(); [659, 523, 392].forEach((f, i) => tom(f, t + i * 0.16, 0.5, { tipo: 'triangle', vol: 0.12 })); }
  };

  // murmúrio: cada pessoa tem uma voz (altura e timbre), cada sílaba vira um "blip" com formante
  const vozes = {};
  function voz(id) {
    if (vozes[id]) return vozes[id];
    let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return (vozes[id] = { base: 150 + (h % 9) * 28, tipo: ['triangle', 'sine', 'square'][h % 3], vel: 0.065 + (h % 5) * 0.008 });
  }
  let falando = 0;
  function murmura(id, txt) {
    if (!falaOn) return;
    if (!ctx || !sfxOn) return;
    const t0 = agora(); if (t0 < falando - 0.3) return;   // não embola várias falas ao mesmo tempo
    const v = voz(id), sil = (String(txt).match(/[aeiouáéíóúâêôãõ]+/gi) || ['a']).slice(0, 12);
    let t = t0;
    sil.forEach((s, i) => {
      const vog = s[0].toLowerCase(), form = { a: 1.0, e: 1.25, i: 1.5, o: 0.85, u: 0.75 }[vog.normalize('NFD')[0]] || 1;
      const f = v.base * form * (1 + (Math.random() - 0.5) * 0.12) * (i === sil.length - 1 && /\?/.test(txt) ? 1.3 : 1);
      const o = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter();
      o.type = v.tipo; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.92, t + v.vel);
      bp.type = 'bandpass'; bp.frequency.value = f * 3; bp.Q.value = 1.2;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v.tipo === 'square' ? 0.08 : 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + v.vel);
      o.connect(bp); bp.connect(g); g.connect(sfxG); o.start(t); o.stop(t + v.vel + 0.02);
      t += v.vel + 0.02;
    });
    falando = t;
  }

  // ===== música =====
  const FAIXA = { inicio: 'manha', preparo: 'manha', expediente: 'dia', fecha: 'noite', conta: 'noite', noite: 'noite', faliu: 'faliu' };
  const VOL = { manha: 0.35, dia: 0.28, noite: 0.35, faliu: 0.45 };
  // faixas que já estão na pasta som/ (as outras ficam em silêncio)
  const TEM = new Set(['manha', 'dia', 'noite', 'faliu']);
  const els = {}; let atual = null;
  function el(n) {
    if (els[n] !== undefined) return els[n];
    if (!TEM.has(n)) return (els[n] = null);
    const a = new Audio('som/' + n + '.mp3'); a.loop = n !== 'faliu'; a.preload = 'auto'; a.volume = 0;
    a.addEventListener('error', () => { els[n] = null; });
    return (els[n] = a);
  }
  function fade(a, alvo, ms, fim) {
    const ini = a.volume, t0 = performance.now();
    const p = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = ini + (alvo - ini) * k; if (k < 1) requestAnimationFrame(p); else if (fim) fim(); };
    p();
  }
  function toca(n) {
    if (!n) return;
    const a = el(n); atual = n;
    for (const [k, x] of Object.entries(els)) if (x && k !== n && !x.paused) fade(x, 0, 900, () => x.pause());
    if (!a || !musOn || !ctx) return;
    if (a.paused) { if (n === 'faliu') a.currentTime = 0; a.play().catch(() => { }); }
    fade(a, (VOL[n] || 0.3) * vm, 1200);
  }
  function fase(f) { const n = FAIXA[f]; if (n && n !== atual) toca(n); }

  function alterna(qual) {
    liga();
    if (qual === 'mus') { musOn = !musOn; if (musOn) { const n = atual; atual = null; toca(n || 'manha'); } else for (const x of Object.values(els)) if (x) fade(x, 0, 400, () => x.pause()); }
    else { sfxOn = !sfxOn; if (sfxG) sfxG.gain.value = sfxOn ? 0.55 * vf : 0; }
    guarda(); return qual === 'mus' ? musOn : sfxOn;
  }

  // volume de 0 a 1 ('mus' ou 'sfx') e liga/desliga o murmúrio das falas
  function volume(qual, v) {
    liga(); v = Math.max(0, Math.min(1, v));
    if (qual === 'mus') { vm = v; const a = atual && els[atual]; if (a && !a.paused) a.volume = (VOL[atual] || 0.3) * vm; }
    else { vf = v; if (sfxG) sfxG.gain.value = sfxOn ? 0.55 * vf : 0; }
    guarda();
  }
  function fala(on) { falaOn = on; guarda(); }

  // ===== amostras gravadas (Magnific): entrada dos momentos, reações, resultado e a música da corrida =====
  // Cada nome tem 1 ou 2 tomadas (nome1, nome2), sorteadas para não cansar. Sem arquivo, cai no efeito sintetizado.
  const AMO = { entra: 2, cobrar: 2, pech: 2, chuva: 2, festa: 2, vcobrar: 2, vpech: 2, vchuva: 2, vfesta: 2, bom: 2, mau: 2, voa: 2, corrida: 0 };
  // tocadas por <audio> (o mesmo caminho das músicas, que funciona dentro do Claude); erro = cai no efeito sintetizado
  const amo = {};
  function carrega(arq) {
    if (amo[arq] !== undefined) return amo[arq];
    const a = new Audio('som/mo/' + arq + '.mp3?v=62'); a.preload = 'auto';
    a.addEventListener('error', () => { amo[arq] = null; });
    a.load(); return (amo[arq] = a);
  }
  function preCarrega() { for (const [n, k] of Object.entries(AMO)) { if (!k) carrega(n); else for (let i = 1; i <= k; i++) carrega(n + i); } }
  const volFx = () => (sfxOn ? 0.55 * vf : 0) * 1.6;
  function amostra(n, { vol = 1, atraso = 0, reserva = null } = {}) {
    if (!sfxOn) return null;
    const k = AMO[n], arq = k ? n + (1 + Math.floor(Math.random() * k)) : n, base = carrega(arq);
    if (!base) { if (reserva && fx[reserva] && ctx) setTimeout(() => fx[reserva](), atraso * 1000); return null; }
    const a = base.cloneNode(); a.volume = Math.max(0, Math.min(1, vol * volFx()));
    const vai = () => a.play().catch(() => { if (reserva && fx[reserva] && ctx) fx[reserva](); });
    if (atraso) setTimeout(vai, atraso * 1000); else vai();
    return a;
  }
  // abaixa a música de fundo por um tempo (a entrada do momento fala mais alto)
  let abafaT = null;
  function abafa(ms, k = 0.25) {
    const a = atual && els[atual]; if (!a || a.paused) return;
    const base = (VOL[atual] || 0.3) * vm; fade(a, base * k, 180);
    clearTimeout(abafaT); abafaT = setTimeout(() => { const b = atual && els[atual]; if (b && !b.paused) fade(b, (VOL[atual] || 0.3) * vm, 700); }, ms);
  }
  // trilha curta por cima (a corrida da chuva): música de fundo quase some enquanto toca
  let trilhaAtiva = null;
  function trilha(n, seg) {
    paraTrilha(); if (!musOn) return;
    const base = carrega(n); if (!base) return;
    const a = base.cloneNode(); a.loop = true; a.volume = Math.min(1, 0.85 * vm); a.play().catch(() => { });
    trilhaAtiva = a; abafa((seg || 12) * 1000 + 400, 0.08);
  }
  function paraTrilha() {
    const a = trilhaAtiva; if (!a) return; trilhaAtiva = null;
    fade(a, 0, 500, () => a.pause());
    clearTimeout(abafaT); const m = atual && els[atual]; if (m && !m.paused) fade(m, (VOL[atual] || 0.3) * vm, 900);
  }
  setTimeout(preCarrega, 1500);
  return { amostra, abafa, trilha, paraTrilha, preCarrega, fx: n => { if (ctx && fx[n]) fx[n](); }, murmura, fase, alterna, volume, fala, estado: () => ({ mus: musOn, sfx: sfxOn, fala: falaOn, vm, vf }) };
})();
