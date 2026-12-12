// Vixe, Faliu! · peças do celular (telas abaixo de 600 px). O computador não usa nada daqui.
// Regras (revisão para celular v2, 11/12): concha única (HUD fino, palco à vista, folha que sobe de baixo, ação no rodapé),
// tudo centralizado (menos ☰ à direita e ‹ voltar à esquerda), margem de 16 px é lei, nada rola para baixo:
// o que não cabe vira carrossel de um card por vez ou janela que sobe de baixo.
window.CEL = (() => {
  const mq = matchMedia('(max-width:599px)');
  const on = () => mq.matches;
  const raiz = document.documentElement;
  const marca = () => raiz.classList.toggle('cel', on());
  marca();
  const ouvintes = [];
  mq.addEventListener('change', () => { marca(); ouvintes.forEach(f => { try { f(on()); } catch (e) { console.error(e); } }); });
  const muda = f => ouvintes.push(f);
  const toque = matchMedia('(hover:none)').matches || 'ontouchstart' in window;

  // ===== carrossel: um card por vez na largura toda, "‹ 1 de N ›" embaixo, arrastar com o dedo e com o mouse =====
  // html(itens, i, rotulo): monta; liga(raiz, {i, muda}): dá vida. O índice vive em raiz._car.i
  const html = (itens, rotulo) => `<div class="car" role="group" aria-roledescription="carrossel" aria-label="${rotulo || 'Opções'}">
      <div class="car-trilho">${itens.map((h, k) => `<div class="car-it" role="group" aria-roledescription="item" aria-label="${k + 1} de ${itens.length}">${h}</div>`).join('')}</div>
      <nav class="car-nav"${itens.length < 2 ? ' hidden' : ''}><button type="button" class="car-s" data-cs="-1" aria-label="Anterior">‹</button><span class="car-n" aria-live="polite"><b>1</b> de ${itens.length}</span><button type="button" class="car-s" data-cs="1" aria-label="Próximo">›</button></nav>
    </div>`;
  const DICA = 'vf-car-dica';
  function liga(box, op = {}) {
    const c = box && (box.classList.contains('car') ? box : box.querySelector('.car')); if (!c) return null;
    const tr = c.querySelector('.car-trilho'), its = [...tr.children], n = its.length;
    const st = { i: Math.max(0, Math.min(n - 1, op.i || 0)), n };
    c._car = st;
    const larg = () => (its[0] && its[0].offsetWidth) || tr.clientWidth || 1;
    const pinta = () => {
      const nb = c.querySelector('.car-n b'); if (nb) nb.textContent = st.i + 1;
      const [a, b] = c.querySelectorAll('.car-s'); if (a) a.disabled = st.i === 0; if (b) b.disabled = st.i === n - 1;
      its.forEach((it, k) => { it.classList.toggle('on', k === st.i); it.inert = k !== st.i; });
    };
    const fixa = k => { k = Math.max(0, Math.min(n - 1, k)); if (k === st.i) return; st.i = k; pinta(); if (op.muda) op.muda(k); };
    const vai = (k, liso = true) => { k = Math.max(0, Math.min(n - 1, k)); tr.scrollTo({ left: k * larg(), behavior: liso && !raiz.classList.contains('calmo') ? 'smooth' : 'auto' }); fixa(k); };
    st.vai = vai;
    // posição inicial sem animação
    requestAnimationFrame(() => { tr.scrollLeft = st.i * larg(); });
    tr.scrollLeft = st.i * larg();
    let t = 0;
    tr.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => fixa(Math.round(tr.scrollLeft / larg())), 90); }, { passive: true });
    c.querySelector('.car-nav').addEventListener('click', ev => { const b = ev.target.closest('[data-cs]'); if (!b) return; ev.stopPropagation(); vai(st.i + +b.dataset.cs); });
    // mouse: arrasta o trilho e solta no card mais perto
    let x0 = null, s0 = 0, moveu = false;
    tr.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse' || ev.button) return; x0 = ev.clientX; s0 = tr.scrollLeft; moveu = false; });
    addEventListener('pointermove', ev => { if (x0 == null) return; const dx = ev.clientX - x0; if (!moveu && Math.abs(dx) < 6) return; if (!moveu) { moveu = true; tr.classList.add('arrastando'); } tr.scrollLeft = s0 - dx; });
    addEventListener('pointerup', ev => {
      if (x0 == null) return; const dx = ev.clientX - x0; x0 = null; if (!moveu) return;
      tr.classList.remove('arrastando');
      const k = Math.abs(dx) > larg() * 0.18 ? st.i + (dx < 0 ? 1 : -1) : st.i;
      vai(k);
    });
    tr.addEventListener('click', ev => { if (moveu) { ev.stopPropagation(); ev.preventDefault(); moveu = false; } }, true);
    tr.tabIndex = -1;
    c.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') { ev.preventDefault(); vai(st.i + 1); } else if (ev.key === 'ArrowLeft') { ev.preventDefault(); vai(st.i - 1); } });
    addEventListener('resize', () => { tr.scrollLeft = st.i * larg(); });
    pinta();
    // primeira vez: o card dá um empurrãozinho de 24 px para o lado e volta (sinal de que tem mais)
    if (n > 1 && !localStorage.getItem(DICA) && !raiz.classList.contains('calmo') && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      setTimeout(() => {
        if (!c.isConnected) return; localStorage.setItem(DICA, '1');
        const it = its[st.i]; it.classList.add('empurra'); setTimeout(() => it.classList.remove('empurra'), 900);
      }, 700);
    }
    return st;
  }

  // ===== janela que sobe de baixo (uma decisão ou um detalhe por vez; nunca janela sobre janela) =====
  let jan = null;
  function janela(titulo, corpo, op = {}) {
    fechaJanela();
    const v = document.createElement('div'); v.className = 'cj-veu';
    v.innerHTML = `<section class="cj ${op.cls || ''}" role="dialog" aria-modal="true" aria-label="${titulo.replace(/<[^>]+>/g, '')}">
        <header class="cj-h"><span></span><h3>${titulo}</h3><button type="button" class="cj-x" aria-label="Fechar">✕</button></header>
        <div class="cj-c">${corpo}</div>${op.pe ? `<footer class="cj-pe">${op.pe}</footer>` : ''}</section>`;
    document.body.append(v); jan = v;
    requestAnimationFrame(() => v.classList.add('on'));
    v.addEventListener('click', ev => { if (ev.target === v || ev.target.closest('.cj-x')) fechaJanela(); else if (op.clique) op.clique(ev); });
    v._fim = op.fim;
    const f = v.querySelector('.cj-x'); if (f) f.focus({ preventScroll: true });
    const cj = v.querySelector('.cj');
    // alcinha (Gustavo 11/12): puxar para cima abre a janela até o topo; para baixo volta ou fecha
    alca(cj, { sobe: () => cj.classList.add('alta'), desce: () => { if (cj.classList.contains('alta')) { cj.classList.remove('alta'); return false; } fechaJanela(); return true; } });
    return cj;
  }
  // alça de arrastar para folhas que sobem de baixo: segue o dedo; soltar decide (para cima = sobe(), para baixo = desce())
  // desce() devolve true quando a folha vai sumir (anima até embaixo)
  function alca(folha, op) {
    let y0 = null, dy = 0, t0 = 0;
    const borda = y => y - folha.getBoundingClientRect().top < 64;
    const ini = y => { if (!borda(y)) return false; y0 = y; dy = 0; t0 = performance.now(); folha.style.transition = 'none'; return true; };
    const mv = y => { if (y0 == null) return; dy = y - y0; folha.style.transform = `translateY(${dy > 0 ? dy : dy / 3}px)`; };
    const fim = () => {
      if (y0 == null) return; y0 = null; const rap = Math.abs(dy) > 24 && performance.now() - t0 < 250;
      folha.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1), max-height .22s';
      if (dy < -40 || (rap && dy < 0)) { folha.style.transform = ''; op.sobe && op.sobe(); }
      else if (dy > Math.min(90, folha.offsetHeight * 0.25) || (rap && dy > 0)) { const some = op.desce && op.desce(); folha.style.transform = some ? `translateY(${folha.offsetHeight}px)` : ''; }
      else if (Math.abs(dy) < 6 && op.toque) { folha.style.transform = ''; op.toque(); }
      else folha.style.transform = '';
      setTimeout(() => { folha.style.transition = ''; folha.style.transform = ''; }, 240);
    };
    folha.addEventListener('touchstart', ev => { if (ev.touches.length === 1) ini(ev.touches[0].clientY); }, { passive: true });
    folha.addEventListener('touchmove', ev => { if (y0 == null) return; ev.preventDefault(); mv(ev.touches[0].clientY); }, { passive: false });
    folha.addEventListener('touchend', fim); folha.addEventListener('touchcancel', fim);
    folha.addEventListener('mousedown', ev => { if (!ini(ev.clientY)) return; const m = e => mv(e.clientY), u = () => { removeEventListener('mousemove', m); removeEventListener('mouseup', u); fim(); }; addEventListener('mousemove', m); addEventListener('mouseup', u); });
  }
  function fechaJanela() { if (!jan) return; const v = jan, f = v._fim; jan = null; v.remove(); if (f) f(); }
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && jan) { ev.stopPropagation(); fechaJanela(); } }, true);

  // ===== barras que abrem: uma por vez =====
  function barras(box) {
    if (!box) return;
    box.addEventListener('click', ev => {
      const b = ev.target.closest('.cb-h'); if (!b || !box.contains(b)) return;
      const art = b.closest('.cb'), abre = !art.classList.contains('aberta');
      box.querySelectorAll('.cb.aberta').forEach(a => { a.classList.remove('aberta'); a.querySelector('.cb-h').setAttribute('aria-expanded', 'false'); });
      if (abre) { art.classList.add('aberta'); b.setAttribute('aria-expanded', 'true'); }
    });
  }

  // em tela de toque não existe clique nem tecla: o texto do jogo fala "toque"
  if (toque) {
    const TROCA = [[/aperte qualquer tecla/g, 'toque na tela'], [/\bClique\b/g, 'Toque'], [/\bclique\b/g, 'toque'], [/\bClicar\b/g, 'Tocar'], [/\bclicar\b/g, 'tocar'], [/\bclicando\b/g, 'tocando'], [/ \(ou arraste o mouse\)/g, ''], [/arraste o mouse/g, 'arraste o dedo']];
    const troca = n => { let t = n.nodeValue, t0 = t; if (!/lique|licar|licando|tecla|mouse/.test(t)) return; for (const [a, b] of TROCA) t = t.replace(a, b); if (t !== t0) n.nodeValue = t; };
    const anda = r => { if (r.nodeType === 3) return troca(r); if (r.nodeType !== 1 || r.closest && r.closest('input,textarea')) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) troca(n); };
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') troca(m.target); else m.addedNodes.forEach(anda); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
    anda(document.body);
  }

  // embrulha(elementos, rotulo): põe elementos que já existem (com canvas e ouvintes) num carrossel e devolve a raiz .car
  const embrulha = (itens, rotulo) => {
    const t = document.createElement('template'); t.innerHTML = html(itens.map(() => ''), rotulo);
    const c = t.content.firstElementChild, its = c.querySelectorAll('.car-it');
    itens.forEach((e, k) => its[k].append(e));
    return c;
  };
  return { on, muda, toque, html, liga, embrulha, janela, fechaJanela, barras, alca, get janelaAberta() { return !!jan; } };
})();
