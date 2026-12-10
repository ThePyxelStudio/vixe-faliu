// ===== tela de capa (splash viva + logo de placa + sons) =====
// Aparece por cima de tudo ao abrir o jogo. 1º toque/tecla: liga o som e mostra "Abrir a bodega".
// 2º: some com fade e revela o menu do jogo (partidas salvas ou criação), que já carregou por baixo.
(() => {
  const css = `
#capa{position:fixed;inset:0;z-index:9999;background:#0d3b4a;overflow:hidden;transition:opacity .6s}
#capa.sai{opacity:0;pointer-events:none}
#capa .cp-fundo,#capa video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#capa::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,40,60,.35) 0,rgba(10,40,60,0) 38%,rgba(10,40,60,0) 70%,rgba(10,30,40,.45) 100%);pointer-events:none}
#capa .cp-logo{position:absolute;left:50%;top:0;width:min(30vw,52vh,620px);aspect-ratio:810/600;transform:translateX(-50%);z-index:2;filter:drop-shadow(0 14px 18px rgba(0,0,0,.35));cursor:pointer}
#capa .cp-logo img{position:absolute;inset:0;width:100%;height:100%}
#capa .cp-prego{pointer-events:none}
#capa .cp-caixa{position:absolute;inset:0;animation:cpCai .9s cubic-bezier(.3,1.6,.5,1) both}
#capa .cp-faliu{transform-origin:50.25% 53.8%;animation:cpPendura 1.3s .7s ease-out both,cpBalanca 3.2s 1.95s ease-in-out infinite}
#capa .cp-faliu.tranco{animation:cpTranco 1.1s ease-out}
@keyframes cpCai{0%{transform:translateY(-120%) rotate(-6deg)}100%{transform:none}}
@keyframes cpPendura{0%{transform:rotate(-38deg);opacity:0}12%{opacity:1}45%{transform:rotate(16deg)}70%{transform:rotate(-7deg)}100%{transform:rotate(3deg)}}
@keyframes cpBalanca{0%,100%{transform:rotate(3deg)}50%{transform:rotate(-3deg)}}
@keyframes cpTranco{0%{transform:rotate(3deg)}12%{transform:rotate(18deg) translateY(2%)}30%{transform:rotate(-11deg)}48%{transform:rotate(7deg)}66%{transform:rotate(-4deg)}100%{transform:rotate(3deg)}}
#capa .cp-aperte{position:absolute;left:50%;bottom:8vh;transform:translateX(-50%);z-index:2;font:800 clamp(16px,2vw,22px)/1 Nunito,system-ui,sans-serif;color:#fff;text-shadow:0 2px 0 #4a2a17,0 0 14px rgba(0,0,0,.6);animation:cpPisca 1.4s 2s ease-in-out infinite both;cursor:pointer;white-space:nowrap}
@keyframes cpPisca{0%,100%{opacity:1}50%{opacity:.35}}
#capa .cp-go{position:absolute;left:50%;bottom:6vh;transform:translateX(-50%) rotate(-2deg);z-index:2;font:24px/1 "Alfa Slab One",Georgia,serif;color:#4a2a17;background:#f6c234;border:4px solid #4a2a17;border-radius:6px;padding:16px 30px;min-height:56px;cursor:pointer;box-shadow:0 6px 0 #4a2a17,0 10px 18px rgba(0,0,0,.35);transition:transform .15s}
#capa .cp-go:hover,#capa .cp-go:focus-visible{transform:translateX(-50%) translateY(-4px) scale(1.05);outline:none}
#capa .cp-go:focus-visible{box-shadow:0 0 0 4px #fff,0 6px 0 #4a2a17}
#capa .cp-som{position:absolute;left:12px;bottom:10px;z-index:3;font:800 14px/1 Nunito,system-ui,sans-serif;color:#4a2a17;background:#f3e6c8;border:3px solid #4a2a17;border-radius:6px;padding:10px 14px;min-height:44px;cursor:pointer}
@media(max-width:700px){#capa .cp-logo{width:82vw}}
@media(prefers-reduced-motion:reduce){#capa .cp-caixa,#capa .cp-faliu,#capa .cp-aperte{animation:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  if (!document.querySelector('link[href*="Alfa+Slab"]')) {
    const f = document.createElement('link'); f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Nunito:wght@800&display=swap'; document.head.append(f);
  }
  const c = document.createElement('section'); c.id = 'capa'; c.setAttribute('aria-label', 'Vixe, Faliu!');
  c.innerHTML = `<img class="cp-fundo" src="capa/splash.jpg" alt="">
    <video src="capa/splash.mp4" poster="capa/splash.jpg" autoplay muted loop playsinline></video>
    <div class="cp-logo" role="img" aria-label="Vixe, Faliu!"><div class="cp-caixa"><img class="cp-placa" src="capa/logo-placa.png?v=4" alt=""><img class="cp-faliu" src="capa/logo-faliu.png?v=4" alt=""><img class="cp-prego" src="capa/logo-prego.png?v=4" alt=""></div></div>
    <div class="cp-aperte">aperte qualquer tecla</div>
    <button type="button" class="cp-go" hidden>Abrir a bodega</button>
    <button type="button" class="cp-som" aria-pressed="false">Som desligado</button>`;
  document.body.append(c);
  const $c = s => c.querySelector(s);
  const vid = $c('video'), faliu = $c('.cp-faliu'), aperte = $c('.cp-aperte'), go = $c('.cp-go'), somBt = $c('.cp-som');
  vid.addEventListener('error', () => vid.remove());

  // sons
  const A = n => { const x = new Audio(n); x.preload = 'auto'; return x; };
  const sons = {}; ['socorro', 'biu', 'fila', 'jegue-fala', 'zurro', 'latido', 'sino', 'prego', 'moedas'].forEach(n => sons[n] = A('capa/som/' + n + '.mp3'));
  const mar = A('capa/som/mar.mp3'); mar.loop = true;
  const voz = A('capa/som/vozerio.mp3'); voz.loop = true;
  const mus = A('capa/som/tema.mp3'); mus.loop = true;
  const VMAR = .6, VMUS = .55;
  let somOn = false, falas = null, vivo = true;
  const toca = (n, v = 1) => { if (!somOn || !vivo) return; const x = sons[n].cloneNode(); x.volume = v; x.play().catch(() => {}); };
  const roteiro = [['fila', .8], ['jegue-fala', .9, 'zurro'], ['latido', .7], ['sino', .6], ['socorro', .85], ['biu', .85]];
  let ri = 0;
  const proxima = () => { const r = roteiro[ri++ % roteiro.length]; toca(r[0], r[1]); if (r[2]) setTimeout(() => toca(r[2], .8), 2300); falas = setTimeout(proxima, 6500 + Math.random() * 4000); };
  const liga = on => {
    somOn = on; somBt.textContent = on ? 'Som ligado' : 'Som desligado'; somBt.setAttribute('aria-pressed', on);
    clearTimeout(falas);
    if (on) {
      mar.volume = VMAR; mus.volume = VMUS; voz.volume = .55; mar.play().catch(() => {}); mus.play().catch(() => {}); voz.play().catch(() => {});
      setTimeout(() => toca('socorro', .9), 1200); setTimeout(() => toca('biu', .9), 7600); falas = setTimeout(proxima, 15000);
    } else { mar.pause(); mus.pause(); voz.pause(); }
  };

  const tranco = () => {
    faliu.classList.remove('tranco'); void faliu.offsetWidth; faliu.classList.add('tranco');
    toca('prego', .7); setTimeout(() => faliu.classList.remove('tranco'), 1150);
  };
  // tranco da plaquinha bem na emenda do loop, para disfarçar a fusão
  let emenda = false;
  vid.addEventListener('timeupdate', () => { const t = vid.currentTime, fim = vid.duration || 9.29; if (t < 1) emenda = false; if (!emenda && t >= fim - 1.05) { emenda = true; tranco(); } });
  $c('.cp-logo').addEventListener('click', e => { e.stopPropagation(); tranco(); });

  const acorda = () => {
    if (!go.hidden) return;
    aperte.hidden = true; go.hidden = false; go.focus({ preventScroll: true });
    if (!somOn) liga(true); tranco();
  };
  const entra = () => {
    if (!vivo) return; vivo = false; clearTimeout(falas); toca('moedas', .9);
    // baixa o som da capa devagar e some
    const v0 = mar.volume, m0 = mus.volume, z0 = voz.volume; let k = 0;
    const desce = setInterval(() => { k += .1; mar.volume = Math.max(0, v0 * (1 - k)); mus.volume = Math.max(0, m0 * (1 - k)); voz.volume = Math.max(0, z0 * (1 - k)); if (k >= 1) { clearInterval(desce); mar.pause(); mus.pause(); voz.pause(); } }, 60);
    c.classList.add('sai');
    removeEventListener('keydown', tecla, true); removeEventListener('pointerdown', segura, true);
    // agora sim deixa o som do jogo acordar (o som.js espera o primeiro toque)
    dispatchEvent(new Event('pointerdown'));
    setTimeout(() => { vid.pause(); c.remove(); }, 700);
  };
  const tecla = e => {
    if (!vivo) return;
    e.stopPropagation(); // a capa engole as teclas enquanto está aberta
    if (go.hidden) { e.preventDefault(); acorda(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); entra(); }
  };
  const segura = e => { if (vivo) e.stopPropagation(); }; // o jogo não recebe toques enquanto a capa está aberta
  addEventListener('keydown', tecla, true);
  addEventListener('pointerdown', segura, true);
  somBt.addEventListener('click', e => { e.stopPropagation(); liga(!somOn); });
  go.addEventListener('click', e => { e.stopPropagation(); entra(); });
  c.addEventListener('click', () => { if (go.hidden) acorda(); });
})();
