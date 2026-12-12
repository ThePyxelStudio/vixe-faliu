// Vixe, Faliu! · protótipo jogável de um dia na bodega
{
  const $ = s => document.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hora = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');

  // ===== números do teste (suposições do documento do loop) =====
  const A = 2;                 // escala do motor voxel → pixel
  const DIA_SEG = 300;         // expediente em segundos reais a 1x (6h às 20h)
  const MIN_POR_SEG = (14 * 60) / DIA_SEG;
  const CONTA = 120;           // aluguel e luz no fim da semana
  const PRAT = 6;              // cabe na prateleira, por produto
  const CASA = 450;            // preço da casa do lado
  const dep = () => S ? (S.up.casa || S.up.deck ? 40 : 24) + (S.up.andar ? 24 : 0) : 24;   // cabe no depósito, por produto (a casa do lado aumenta)
  const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  const { PROD, LANCHE_MAQ, NEGOCIOS } = CAT;
  // o negócio da partida: bodega em Tambaú ou barraca de coco na orla de Cabo Branco
  let NEG = 'bodega', CATS, VAGAS, MAQ, ORDEM;
  function usaNegocio(n) {
    NEG = NEGOCIOS[n] ? n : 'bodega'; const g = NEGOCIOS[NEG];
    CATS = g.CATS; VAGAS = g.VAGAS; MAQ = g.MAQ; ORDEM = g.prods;
    CENA.setNeg(NEG);
    for (const k in W) { T3D.esquece(W[k]); delete W[k]; }
  }
  const ehBarraca = () => NEG === 'barraca';
  // no bairro, quem começa na barraca vê a bodega de Tambaú como o ponto à venda
  const PONTO_B = { id: 'bodegaP', nome: 'Ponto de bodega em Tambaú', cor: '#7fd3c3', txt: 'Uma bodega de esquina em Tambaú, com freguesia fiel. O dono quer passar o ponto.', trava: 2500 };
  const bairro = () => ehBarraca() ? BAIRRO.map(b => b.id === 'orla' ? PONTO_B : b) : BAIRRO;
  const lugar = id => MAPA.LUG[id === 'bodegaP' || (id === 'casa' && !ehBarraca()) ? 'loja' : id === 'casa' ? 'orla' : id];
  const nomeNeg = () => ehBarraca() ? 'barraca' : 'bodega';
  const CHEGADAS = [3, 4, 3, 2, 1.5, 2, 2, 1.5, 1.5, 1.5, 2, 3, 3, 2]; // clientes por hora, das 6h às 19h
  const MEL_B = {
    ventilador: ['Toldo de lona na entrada', 'Sombra pra fila: freguês aguenta 25% mais tempo.'],
    pintura: ['Barraca pintada de azul e branco', 'Barraca mais bonita: +8 de fama na hora.'],
    plantas: ['Rede de varanda e espada-de-são-jorge', 'Aconchego: +4 de fama e menos aperreio no fiado.'],
    formica: ['Balcão de madeira envernizada', 'Caixa mais ajeitado: freguês espera 15% mais no pagamento.'],
    cadeiras: ['Banquinhos no balcão', 'Quem espera na fila perde a paciência mais devagar.'],
    letreiro: ['Placa "COCO GELADO" pintada à mão', 'A orla toda vê a barraca: 15% mais fregueses.']
  };
  const MEL = () => ehBarraca() ? MELHORIAS.map(m => MEL_B[m.id] ? { ...m, nome: MEL_B[m.id][0], efeito: MEL_B[m.id][1] } : m) : MELHORIAS;
  const MELHORIAS = [
    { id: 'ventilador', tipo: 'equip', nome: 'Ventilador de parede', custo: 60, efeito: 'Freguês aguenta 25% mais tempo na loja.' },
    { id: 'maquininha', tipo: 'equip', nome: 'Maquininha de cartão', custo: 150, efeito: 'Um terço da freguesia passa o cartão: um clique, sem troco. A maquininha come 3% e às vezes fica sem sinal.' },
    { id: 'registradora', tipo: 'equip', nome: 'Conserto do visor do caixa', custo: 70, efeito: 'O visor volta a mostrar quanto falta de troco.' },
    { id: 'radio', tipo: 'equip', nome: 'Rádio de pilha no balcão', custo: 45, efeito: 'Forró baixinho: a fila reclama 15% menos.' },
    { id: 'pintura', tipo: 'reforma', nome: 'Pintura rosa com barrado amarelo-ovo', custo: 90, efeito: 'Loja mais bonita: +8 de fama na hora.' },
    { id: 'plantas', tipo: 'reforma', nome: 'Plantas e quadro de São José', custo: 40, efeito: 'Aconchego: +4 de fama e menos aperreio no fiado.' },
    { id: 'formica', tipo: 'reforma', nome: 'Balcão novo de fórmica', custo: 100, efeito: 'Caixa mais ajeitado: freguês espera 15% mais no pagamento.' },
    { id: 'cadeiras', tipo: 'reforma', nome: 'Cadeiras na calçada', custo: 80, efeito: 'Quem espera na fila perde a paciência mais devagar.' },
    { id: 'letreiro', tipo: 'reforma', nome: 'Letreiro pintado à mão', custo: 120, efeito: 'A rua toda vê a bodega: 15% mais fregueses.' }
  ];
  const BAIRRO = [
    { id: 'radio', nome: 'Rádio Maré Mansa FM', x: 300, y: 92, cor: '#e86a92', txt: 'A rádio comunitária de Tambaú lê anúncio entre um forró e outro.', acao: 'Anúncio amanhã', custo: 30, efeito: 'Vem 20% mais gente amanhã.' },
    { id: 'quadrilha', nome: 'Praça e quadrilha junina', x: 170, y: 215, cor: '#f2c230', txt: 'A quadrilha do bairro ensaia na praça e vive sem dinheiro para o tecido de chita.', acao: 'Ajudar a quadrilha', custo: 40, efeito: 'Festa na rua amanhã (+25% de gente) e +3 de fama.' },
    { id: 'atacarejo', nome: 'Atacarejo da BR', x: 90, y: 330, cor: '#3f8f73', txt: 'Lá longe, perto da BR. Tudo mais barato, mas a ida e a volta comem a manhã.', acao: 'Comprar lá amanhã', custo: 0, efeito: 'Estoque 20% mais barato amanhã, mas a loja só abre às 7h.' },
    { id: 'parceiros', nome: 'Conveniência Os Parceiros', x: 360, y: 250, cor: '#5a7fd0', txt: 'A concorrência, duas ruas pra baixo. Sempre inventa uma promoção.', acao: 'Espiar a promoção deles', custo: 0, efeito: 'Descobre o que eles vão baratear amanhã (esse produto vende menos na sua loja).' },
    { id: 'orla', nome: 'Ponto na orla de Cabo Branco', x: 520, y: 300, cor: '#c8322b', txt: 'Um ponto de barraca na areia, com vista pro mar. O dono quer vender.', trava: 2500 }
  ];

  const HERANCAS = [
    { id: 'socorro', nome: 'Freguês fiel', txt: 'Dona Socorro segue você: a fama no bairro começa mais alta.' },
    { id: 'damiao', nome: 'Fornecedor camarada', txt: 'Seu Damião cobra 10% menos no atacado.' },
    { id: 'filtro', nome: 'Filtro de barro da avó', txt: 'Objeto de sorte: todo freguês tem 10% mais paciência.' },
    { id: 'folheto', nome: 'Folheto "A peleja do caderninho"', txt: 'Quem pendura paga com mais frequência.' },
    { id: 'abertura', nome: 'Promoção de abertura', txt: 'Começa com 40 contos a mais no caixa.' },
    { id: 'mao', nome: 'Mão boa pra conta', txt: 'Você atende 20% mais rápido.' }
  ];
  // ===== entre uma partida e outra: álbum de fregueses e Sabedoria de Mainha =====
  const META_K = 'vixe-faliu-meta';
  let META = (() => { try { return JSON.parse(localStorage.getItem(META_K)) || null; } catch (e) { return null; } })() || {};
  META.album = META.album || {}; META.sab = META.sab || []; META.vida = Object.assign({ dias: 0, atend: 0, trocos: 0, falencias: 0, raros: 0 }, META.vida || {});
  const gravaMeta = () => { try { localStorage.setItem(META_K, JSON.stringify(META)); } catch (e) { /* sem armazenamento */ } };
  const OPC = (() => { try { return JSON.parse(localStorage.getItem('vixe-opcoes')) || {}; } catch (e) { return {}; } })();
  const gravaOpc = () => { try { localStorage.setItem('vixe-opcoes', JSON.stringify(OPC)); } catch (e) { /* sem armazenamento */ } };
  const NOMES = {
    bodega: { pre: ['Bodega', 'Mercearia', 'Mercadinho', 'Armazém', 'Bodeguinha'], suf: ['de {n}', 'de {n}', 'Pague Pouco', 'Tem de Tudo', 'Chega Mais', 'Vixe Que Barato', 'Pão Quentinho', 'Sorriso de Tambaú', 'Fiado Só Amanhã', 'São José', 'Boa Vizinhança', 'do Povo'] },
    barraca: { pre: ['Barraca', 'Quiosque', 'Cantinho', 'Barraquinha'], suf: ['de {n}', 'de {n}', 'Coco Gelado', 'Maré Mansa', 'Pé na Areia', 'Sol de Cabo Branco', 'Onda Boa', 'da Jangada', 'Brisa do Mar'] }
  };
  const sorteiaNome = () => { const N = NOMES[NEG === 'barraca' ? 'barraca' : 'bodega']; return pick(N.pre) + ' ' + pick(N.suf).replace('{n}', (JOG.nome || 'Cris').split(' ')[0]); };
  const nomeLoja = () => S.nomeLoja || (S.nomeLoja = sorteiaNome());
  const RAROS = [
    { id: 'turista', nome: 'Turista de Buenos Aires', oi: '¡Hola! ¿Tenés agua de coco?', bye: '¡Qué lindo lugar! ¡Gracias!', agrado: 'dobro', efeito: 'Paga o dobro, feliz da vida.',
      spec: { pele: '#ecc3a0', roupa: 'camisa', c1: '#f2c230', c2: '#3a8fd8', padrao: 'pontos', perna: 'bermuda', cp: '#f3eee2', cabelo: '#d4a85a', estilo: 'chapeu', chinelo: '#2a5aa6', aces: 'escuros', corpo: 'cheinho', sig: 'turista' } },
    { id: 'reporter', nome: 'Repórter da TV Maré', oi: 'Posso gravar uma passagem aqui?', bye: 'Vai passar no jornal da noite!', fama: 6, efeito: '+6 de fama: a loja aparece no jornal.',
      spec: { pele: '#7a4a32', roupa: 'camisa', c1: '#2a5aa6', padrao: 'lisa', perna: 'calca', cp: '#2f2f33', cabelo: '#1f1a18', estilo: 'curto', chinelo: '#2f2f33', extra: 'oculos', sig: 'reporter' } },
    { id: 'sanfoneiro', nome: 'Sanfoneiro de passagem', oi: 'Toco um xote em troca de um cafezinho!', bye: 'Ô xote bom, tá ouvindo?', calma: true, efeito: 'Toca um xote: a fila fica calma por uma hora.',
      spec: { pele: '#8d5a3b', roupa: 'camisa', c1: '#8a5a3a', c2: '#f2c230', padrao: 'listra', perna: 'calca', cp: '#3a2620', cabelo: '#3a2620', estilo: 'chapeu', chinelo: '#8a5a3a', rosto: 'bigode', sig: 'sanfoneiro' } },
    { id: 'noiva', nome: 'Noiva atrasada', oi: 'O casamento é daqui a meia hora!!', bye: 'Deus lhe pague! Tô linda?', tipo: 'avexado', agrado: 15, efeito: 'Pressa danada, mas deixa 15 contos de agrado.',
      spec: { pele: '#a46b47', roupa: 'vestido', c1: '#f4f4f0', padrao: 'lisa', perna: 'nada', cabelo: '#3a2620', estilo: 'coque', chinelo: '#f4f4f0', aces: 'brinco', sig: 'noiva' } },
    { id: 'pescador', nome: 'Pescador da jangada', oi: 'Peguei agulhinha hoje, viu?', bye: 'Amanhã trago um peixe pra tu.', agrado: 10, efeito: 'Deixa 10 contos e uma história de pescador.',
      spec: { pele: '#5a3a28', roupa: 'regata', c1: '#f3eee2', perna: 'bermuda', cp: '#3f8f73', cabelo: '#cfc8be', estilo: 'chapeu', chinelo: '#2f2f33', rosto: 'barba', corpo: 'forte', sig: 'pescador' } },
    { id: 'vovo', nome: 'Vó do dominó', oi: 'Ganhei a rodada, hoje eu comemoro!', bye: 'Bate-volta, meu bem!', quatro: true, efeito: 'Compra quatro coisas de uma vez.',
      spec: { pele: '#c98f66', roupa: 'vestido', c1: '#9b5fc0', c2: '#f3eee2', padrao: 'pontos', perna: 'nada', cabelo: '#e6e1d8', estilo: 'coque', chinelo: '#e86a92', extra: 'oculos', corpo: 'cheinho', sig: 'vovo' } }
  ];
  const TIPO_SPEC = {
    comum: { pele: '#b07a56', roupa: 'camisa', c1: '#7fd3c3', padrao: 'lisa', perna: 'bermuda', cp: '#2a5aa6', cabelo: '#1f1a18', estilo: 'curto', chinelo: '#2f2f33' },
    avexado: { pele: '#8d5a3b', roupa: 'camisa', c1: '#c8322b', c2: '#f3eee2', padrao: 'listra', perna: 'calca', cp: '#2f2f33', cabelo: '#1f1a18', estilo: 'bone', chinelo: '#f4f4f0' },
    pirangueiro: { pele: '#d9a37e', roupa: 'regata', c1: '#3f9a4c', perna: 'bermuda', cp: '#b59a6a', cabelo: '#5c3a26', estilo: 'careca', chinelo: '#2f2f33', rosto: 'cavanhaque', aces: 'escuros' },
    fofoqueira: { pele: '#7a4a32', roupa: 'vestido', c1: '#e88a3a', c2: '#f2c230', padrao: 'pontos', perna: 'nada', cabelo: '#1f1a18', estilo: 'blackpower', chinelo: '#f2c230', extra: 'sacola' }
  };
  const ALBUM = [
    { id: 'rua', nome: 'Gente da rua', bonus: 'Freguês sem nome espera 5% mais.', figs: [['comum', 'Freguês de sempre', 'Só quer o pão.'], ['avexado', 'Avexado', 'Tudo pra ontem.'], ['pirangueiro', 'Pirangueiro', 'Pechincha até o troco.'], ['fofoqueira', 'Fofoqueira', 'Sabe de tudo antes de todo mundo.']] },
    { id: 'viz', nome: 'Vizinhos de nome', bonus: 'Começa toda partida com +3 de fama.', figs: [['socorro', 'Dona Socorro', 'Vem todo dia cedinho.'], ['biu', 'Seu Biu', 'Aparece no fim da tarde.'], ['zefa', 'Zefa', 'Passa um dia sim, outro não.'], ['lucicleide', 'Lucicleide', 'Vem de três em três dias.']] },
    { id: 'raros', nome: 'Raros do bairro', bonus: 'Freguês raro deixa 50% mais agrado.', figs: RAROS.map(r => [r.id, r.nome, r.efeito]) }
  ];
  const temFig = id => !!META.album[id];
  const paginaCheia = pg => ALBUM.find(a => a.id === pg).figs.every(f => temFig(f[0]));
  const SABEDORIA = [
    { id: 'guarda', dito: 'Quem guarda, tem.', efeito: 'Começa com 15 contos a mais.', cond: 'Passe 7 dias de loja aberta (somando todas as partidas).', prog: () => [META.vida.dias, 7] },
    { id: 'cair', dito: 'Cair também ensina.', efeito: 'Na primeira semana, todo freguês espera 5% mais.', cond: 'Vá à falência uma vez.', prog: () => [META.vida.falencias, 1] },
    { id: 'trato', dito: 'Freguês bem tratado volta.', efeito: 'Começa com +4 de fama.', cond: 'Dê 40 trocos certos.', prog: () => [META.vida.trocos, 40] },
    { id: 'fiado', dito: 'Fiado é amizade com data.', efeito: 'Quem pendura paga com mais frequência.', cond: 'Atenda 150 fregueses.', prog: () => [META.vida.atend, 150] },
    { id: 'raro', dito: 'Gente diferente traz sorte.', efeito: 'Freguês raro aparece mais vezes.', cond: 'Atenda 3 fregueses raros.', prog: () => [META.vida.raros, 3] },
    { id: 'povo', dito: 'Quem conhece o povo vende mais.', efeito: 'Vem 5% mais gente.', cond: 'Cole 10 figurinhas no álbum.', prog: () => [Object.keys(META.album).length, 10] }
  ];
  const sab = id => META.sab.includes(id);
  function aprendeMainha() {
    const novas = SABEDORIA.filter(x => !sab(x.id) && x.prog()[0] >= x.prog()[1]);
    for (const x of novas) META.sab.push(x.id);
    gravaMeta(); return novas;
  }
  // paletas com nome (a criação de personagem mostra o nome da cor escolhida)
  const PAL = {
    pele: [['#4a2f22', 'Jambo escuro'], ['#5a3a28', 'Cacau'], ['#7a4a32', 'Canela'], ['#8d5a3b', 'Rapadura'], ['#a46b47', 'Castanha'], ['#b07a56', 'Mel'], ['#c98f66', 'Areia'], ['#d9a37e', 'Tapioca'], ['#ecc3a0', 'Coco']],
    cabelo: [['#1f1a18', 'Preto'], ['#3a2620', 'Castanho escuro'], ['#5c3a26', 'Castanho'], ['#8a5a32', 'Mel'], ['#a8432f', 'Ruivo'], ['#d4a85a', 'Loiro'], ['#cfc8be', 'Grisalho'], ['#e6e1d8', 'Branco'], ['#e86a92', 'Rosa chiclete'], ['#3a8fd8', 'Azul']],
    roupa: [['#e86a92', 'Rosa chita'], ['#c8322b', 'Urucum'], ['#e88a3a', 'Caju'], ['#f2c230', 'Amarelo-ovo'], ['#3f9a4c', 'Folha'], ['#2f735c', 'Mata'], ['#7fd3c3', 'Verde-água'], ['#2a5aa6', 'Anil'], ['#1f3a6b', 'Marinho'], ['#9b5fc0', 'Lilás'], ['#8a5a3a', 'Couro'], ['#f3eee2', 'Algodão'], ['#2f2f33', 'Carvão']]
  };
  const PELES = PAL.pele.map(c => c[0]), CABELOS = PAL.cabelo.slice(0, 8).map(c => c[0]), ROUPAS = PAL.roupa.map(c => c[0]);
  // Painho e Mainha (só o retrato, no painel da noite)
  const PAIS = {
    mainha: { pele: '#b07a56', roupa: 'vestido', c1: '#3f9a8a', c2: '#f2c230', padrao: 'chita', perna: 'nada', cabelo: '#cfc8be', estilo: 'coque', chinelo: '#e86a92' },
    painho: { pele: '#b07a56', roupa: 'camisa', c1: '#f3eee2', c2: '#2a5aa6', padrao: 'listra', perna: 'calca', cp: '#3a2620', cabelo: '#cfc8be', estilo: 'chapeu', chinelo: '#3a2620', rosto: 'bigode' }
  };
  const FIXOS = {
    socorro: { nome: 'Dona Socorro', conf: 0.95, fiado: 0.35, spec: { pele: '#8d5a3b', roupa: 'vestido', c1: '#e8473a', c2: 1, padrao: 'chita', perna: 'nada', cabelo: '#e6e1d8', estilo: 'coque', chinelo: '#e86a92', extra: 'sacola', sig: 'socorro' }, oi: 'Bom dia, meu filho! O de sempre.' },
    biu: { nome: 'Seu Biu', conf: 0.55, fiado: 0.7, spec: { pele: '#b07a56', roupa: 'camisa', c1: '#9cc7e8', c2: '#f4f4f0', padrao: 'listra', perna: 'bermuda', cp: '#b59a6a', cabelo: '#cfc8be', estilo: 'careca', chinelo: '#2f2f33', extra: 'toalha', rosto: 'bigode', sig: 'biu' }, oi: 'Bota no caderno que sexta eu acerto.' },
    zefa: { nome: 'Zefa', conf: 0.8, fiado: 0.15, tipo: 'fofoqueira', spec: { pele: '#7a4a32', roupa: 'vestido', c1: '#e86a92', c2: '#f3eee2', perna: 'saia', cp: '#e86a92', cabelo: '#1f1a18', estilo: 'cacheado', chinelo: '#f2c230', extra: 'oculos', sig: 'zefa' }, oi: 'Menina, nem te conto...' },
    lucicleide: { nome: 'Lucicleide', conf: 0.85, fiado: 0.2, spec: { pele: '#d9a37e', roupa: 'regata', c1: '#f2c230', perna: 'bermuda', cp: '#2a5aa6', cabelo: '#6b4a2e', estilo: 'longo', chinelo: '#3f9a4c', sig: 'luci' }, oi: 'Oi! Tô com pressa, viu?' }
  };
  const FOFOCAS = [
    { t: 'Soube que amanhã chove, viu? Tô só dizendo.', ef: s => { s.amanha.chuva = true; } },
    { t: 'Dizem que o café vai subir no atacado. Eu, se fosse você, já estocava.', ef: s => { s.amanha.cafeCaro = true; } },
    { t: 'O filho de Lucicleide passou no vestibular! Amanhã a rua toda vai sair pra comemorar.', ef: s => { s.amanha.festa = true; } },
    { t: 'Tão dizendo que vai ter forró na praça no sábado.', ef: () => {} },
    { t: 'A vizinha do 12 agora só come cuscuz de noite. Flocão vai sair que só.', ef: () => {} },
    { t: 'O cachorro caramelo da esquina tem três donos e nenhum ao mesmo tempo.', ef: () => {} }
  ];
  const VERSOS = {
    bom: ['Abriu cedo a bodega,', 'vendeu pão, café, flocão;', 'no fim do dia a gaveta', 'fez barulho de tostão.'],
    demora: ['O freguês chegou com pressa,', 'ficou plantado no balcão;', 'cansou, foi embora andando', 'e levou o dinheiro na mão.'],
    caro: ['Botou preço lá nas nuvens', 'pensando em ficar rico;', 'o povo olhou a etiqueta', 'e disse: aqui eu não fico.'],
    acabou: ['Faltou pão logo cedinho,', 'faltou café no balcão;', 'quem compra pouco de manhã', 'passa a tarde dizendo não.'],
    fiado: ['O caderninho engordou,', 'tem nome de toda a rua;', 'se todo mundo pagar,', 'a sorte da bodega é tua.'],
    pao: ['Comprou pão feito padeiro,', 'sobrou saco no balcão;', 'amanhã vira torrada', 'ou farelo pro feijão.'],
    prejuizo: ['Gastou mais do que vendeu,', 'a gaveta reclamou;', 'amanhã tem outro dia,', 'que o de hoje já passou.'],
    morno: ['Dia calmo na bodega,', 'nem muito nem tão pouquinho;', 'quem vende devagarinho', 'também faz o seu caminho.'],
    faliu: ['Vixe, faliu a bodega,', 'foi-se o caixa e o balcão;', 'mas quem nasce bodegueiro', 'se levanta lá do chão.']
  };

  // ===== estado =====
  const JOG0 = { negocio: 'bodega', nome: 'Cris', sexo: 'filho', pele: 3, cabelo: 0, estilo: 'curto', camisa: 7, cor2: 11, roupa: 'camisa', padrao: 'lisa', perna: 'bermuda', calca: 8, corpo: 'normal', rosto: 'nada', aces: 'nada',
    apelido: 'Caçula', bairro: 'Tambaú', dom: 'prosa', promessa: 'pagar o aluguel em dia' };
  let S = null, JOG = { ...JOG0 };
  let HER = [];
  // o "tino" escolhido na carta: um jeito que você tem pra coisa, e que vale como uma herança pequena
  const TINOS = {
    conta:    { nome: 'Conta de cabeça', frase: 'fazer conta de cabeça', efeito: 'O visor do troco já começa consertado.', her: null, ic: 'conta', cor: '#2a9db0', num: '70', numTxt: 'contos de conserto poupados', contra: { caixa: -20 }, contraTxt: 'Começa com 20 contos a menos: o conserto saiu do seu bolso.' },
    prosa:    { nome: 'Prosa boa', frase: 'prosear com o freguês', efeito: 'A fama no bairro começa mais alta.', her: 'socorro', ic: 'prosa', cor: '#e86a92', num: '+12', numTxt: 'de fama no começo', contra: { fiado: 1.4 }, contraTxt: 'Amizade demais: mais gente pede pra pendurar.' },
    pechincha:{ nome: 'Faro de pechincha', frase: 'arrancar desconto do atacado', efeito: 'Seu Damião cobra 10% menos.', her: 'damiao', ic: 'pechincha', cor: '#3f9a4c', num: '−10%', numTxt: 'em tudo no atacado', contra: { fama: -8 }, contraTxt: 'A rua acha você pão-duro: a fama começa mais baixa.' },
    cobrar:   { nome: 'Cobrar sem brigar', frase: 'cobrar fiado sem perder amizade', efeito: 'Quem pendura paga mais vezes.', her: 'folheto', ic: 'cobrar', cor: '#9b5fc0', num: '+20%', numTxt: 'de chance de receber o fiado', contra: { pac: 0.92 }, contraTxt: 'Exigente: o freguês tem um tiquinho menos de paciência.' },
    paciencia:{ nome: 'Paciência de rede', frase: 'acalmar freguês avexado', efeito: 'Todo freguês espera 10% mais.', her: 'filtro', ic: 'rede', cor: '#e88a3a', num: '+10%', numTxt: 'de paciência em todo freguês', contra: { anda: 0.88 }, contraTxt: 'Calma demais: você anda mais devagar pra repor.' },
    pedemeia: { nome: 'Pé-de-meia', frase: 'guardar dinheiro', efeito: 'Começa com 40 contos a mais.', her: 'abertura', ic: 'meia', cor: '#f2c230', num: '+40', numTxt: 'contos no primeiro dia', contra: { custo: 1.05 }, contraTxt: 'Seu Damião sabe que você tem: cobra 5% a mais.' },
    ligeiro:  { nome: 'Ligeiro', frase: 'correr pra repor prateleira', efeito: 'Você anda 20% mais rápido.', her: 'mao', ic: 'ligeiro', cor: '#c8322b', num: '+20%', numTxt: 'mais rápido pra repor', contra: { recusa: 1.25 }, contraTxt: 'Afobado: freguês reclama mais de preço alto.' },
    labia:    { nome: 'Lábia', frase: 'convencer que o preço é justo', efeito: 'Freguês reclama menos de preço alto.', her: 'labia', ic: 'labia', cor: '#2a5aa6', num: '−40%', numTxt: 'de reclamação de preço', contra: { conf: -0.12 }, contraTxt: 'Lábia vira fiado: quem pendura paga menos vezes.' }
  };
  const ICT = {
    conta: '<rect x="6" y="3" width="12" height="18" rx="2"/><rect x="8" y="5" width="8" height="4" rx="1" class="f"/><path d="M9 12h0M12 12h0M15 12h0M9 15h0M12 15h0M15 15h0M9 18h0M12 18h0M15 18h0"/>',
    prosa: '<path d="M4 6h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3 3v-3H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M18 9h2a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3-3h-3"/>',
    pechincha: '<path d="M3 12l9-9h8v8l-9 9z"/><circle cx="16" cy="8" r="1.6" class="f"/><path d="M8 13l3 3"/>',
    cobrar: '<rect x="5" y="3" width="13" height="18" rx="1.5"/><path d="M8 3v18M11 8h4M11 12h4M11 16h3"/>',
    rede: '<path d="M2 7l4 3h12l4-3"/><path d="M6 10c1 6 11 6 12 0"/><path d="M8 10l1 4M12 10v5M16 10l-1 4"/>',
    meia: '<path d="M9 3h6v8l3 4a3 3 0 0 1-2 5h-4a5 5 0 0 1-3-2l-1-2V3z"/><path d="M9 6h6"/>',
    ligeiro: '<path d="M14 4a2 2 0 1 1 0 .1M10 9l4-1 2 4 3 1M13 8l-2 6 3 3v4M11 14l-3 2-3-1"/><path d="M2 9h4M1 13h3"/>',
    labia: '<path d="M3 12c3-4 6-5 9-3 3-2 6-1 9 3-3 4-6 5-9 5s-6-1-9-5z"/><path d="M3 12h18"/>'
  };
  const icoTino = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICT[TINOS[k].ic]}</svg>`;
  const tem = id => HER.includes(id) || (TINOS[JOG.dom] && TINOS[JOG.dom].her === id);
  const contra = (k, pad) => { const t = TINOS[JOG.dom]; return t && t.contra && t.contra[k] != null ? t.contra[k] : pad; };
  // ===== vagas da loja =====
  const vagaOk = v => !v.precisa || (S && S.up[v.precisa]);
  const vagaDe = id => VAGAS.find(v => vagaOk(v) && S.loja[v.id] === id);
  const naLoja = () => VAGAS.filter(v => vagaOk(v) && S.loja[v.id]).map(v => S.loja[v.id]);
  const posProd = id => { const v = vagaDe(id); return v ? v.pick : L.caixa; };
  const precisaDe = id => { const v = VAGAS.find(v => v.fixo === id); return v ? v.precisa : PROD[id].cat === 'gelado' ? 'freezer' : null; };
  const liberado = id => { const m = precisaDe(id); return !m || !!S.up[m]; };
  const vagasCat = c => VAGAS.filter(v => v.cat === c && !v.fixo && vagaOk(v));
  const zerada = v => { const id = S.loja[v.id]; return id && fase === 'preparo' && !((S.prat[id] || 0) + (S.estoque[id] || 0) + (compra[id] || 0)); };   // produto sem nada na loja nem no pedido não segura o lugar
  const livreCat = c => vagasCat(c).find(v => !S.loja[v.id]) || vagasCat(c).find(zerada);
  function poeNaLoja(id) { const v = livreCat(PROD[id].cat); if (v) S.loja[v.id] = id; return !!v; }
  function tiraDaLoja(id) { const v = vagaDe(id); if (!v || v.fixo) return; S.loja[v.id] = null; S.estoque[id] = Math.min(dep() * 2, S.estoque[id] + S.prat[id]); S.prat[id] = 0; }
  function ativaMaquina(m) {
    S.up[m] = true;
    for (const v of VAGAS) if (v.precisa === m && v.fixo) S.loja[v.id] = v.fixo;
    if (MAQ[m] && MAQ[m].libera.length && !MAQ[m].libera.some(id => vagaDe(id))) { const id = MAQ[m].libera[0]; if (!vagaDe(id)) poeNaLoja(id); }
  }

  function novoJogo() {
    S = {
      dia: 1, data: 0, ini: { mes: Math.floor(Math.random() * 12) }, caixa: 150 + (tem('abertura') ? 40 : 0) + contra('caixa', 0) + (sab('guarda') ? 15 : 0), fama: (tem('socorro') ? 62 : 50) + contra('fama', 0) + (sab('trato') ? 4 : 0) + (paginaCheia('viz') ? 3 : 0),
      negocio: NEG, estoque: Object.fromEntries(ORDEM.map(k => [k, NEGOCIOS[NEG].estoque[k] || 0])),
      prat: Object.fromEntries(ORDEM.map(k => [k, 0])), querem: {},
      loja: { ...NEGOCIOS[NEG].loja },
      preco: Object.fromEntries(ORDEM.map(k => [k, PROD[k].justo])),
      caderno: [], up: JOG.dom === 'conta' ? { registradora: true } : {}, amanha: {}, hist: [], ontem: {}, dicas: {}, falencias: S ? S.falencias : 0
    };
    S.nomeLoja = sorteiaNome();
    invalidar();
  }
  const diaSemana = () => (S.data != null ? S.data : S.dia - 1) % 7;
  // ===== calendário da história: 2 anos em uns 45 dias jogados =====
  // No começo você joga todo dia; quanto maior a loja, mais tempo passa entre um dia jogado e outro (doc, aprovado 2026-12-09).
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const ALUGUEL_ERA = { bodega: 1, mercadinho: 1.5, emporio: 2, rede: 3 };
  function dataDe(n) {
    const ini = (S && S.ini) || { mes: 0 }, d = new Date(2027, ini.mes, 1);
    while (d.getDay() !== 1) d.setDate(d.getDate() + 1);   // a partida começa numa segunda
    d.setDate(d.getDate() + n); return d;
  }
  const fmtData = (n, curto) => { const d = dataDe(n); return curto ? `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}` : `${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const aluguelSemana = () => Math.round(CONTA * (ALUGUEL_ERA[eraDe(S.acum || 0).id] || 1));
  function proxPasso() {
    if (!S.proxPasso) {
      const e = eraDe(S.acum || 0).id;
      S.proxPasso = e === 'bodega' ? (S.dia < 7 ? 1 : (Math.random() < 0.5 ? 2 : 3)) : e === 'mercadinho' ? 7 : e === 'emporio' ? 21 : 30;
    }
    const passo = S.proxPasso, semanas = Math.floor((S.data + passo) / 7) - Math.floor(S.data / 7);
    return { passo, semanas, aluguel: semanas * aluguelSemana() };
  }
  // quanto a loja faz sozinha por dia (com Mainha ou funcionário tomando conta): 60% da média dos últimos dias jogados
  const lucroSozinha = () => { const u = S.hist.slice(-3); if (!u.length) return 0; const p2 = S.ponto2 && S.ponto2.hist && S.ponto2.hist.length ? S.ponto2.hist.reduce((a, v) => a + v, 0) / S.ponto2.hist.length : 0; return Math.max(0, Math.round(u.reduce((a, h) => a + h.lucro, 0) / u.length * 0.6 + p2 * 0.8)); };
  const filhoA = () => JOG.sexo === 'filha' ? 'minha filha' : JOG.sexo === 'cria' ? 'meu bem' : 'meu filho';
  function specJog() {
    const estilo = JOG.estilo;
    const J2 = { ...JOG0, ...JOG }, c1 = ROUPAS[J2.camisa] || ROUPAS[0], c2 = ROUPAS[J2.cor2] || ROUPAS[11];
    return { pele: PELES[J2.pele] || PELES[3], roupa: J2.roupa, c1, c2: J2.padrao === 'lisa' ? undefined : c2, padrao: J2.padrao, perna: J2.roupa === 'vestido' ? 'nada' : J2.perna, cp: ROUPAS[J2.calca] || '#2a5aa6',
      cabelo: (PAL.cabelo[J2.cabelo] || PAL.cabelo[0])[0], estilo, chinelo: '#e86a92', corpo: J2.corpo, rosto: J2.rosto, aces: J2.aces };
  }
  function custo(id) {
    let c = PROD[id].custo;
    if (id === 'cafe' && S.hoje && S.hoje.cafeCaro) c += 2;
    if (tem('damiao')) c *= 0.9;
    c *= contra('custo', 1);
    if (S.hoje && S.hoje.atacarejo) c *= 0.8;
    c *= cartaEf('custo', 1);
    return Math.max(1, Math.round(c));
  }
  function aperreio() {
    const falta = CONTA - S.caixa, d = diaSemana();
    return clamp(Math.round(25 + falta / CONTA * 55 + (falta > 0 ? d * 4 : 0)), 0, 100);
  }

  // ===== desenho (3D: tres.js monta e ilumina os mundos voxel; aqui só dizemos o que está em cena) =====
  const cv = $('#cena'), cx = cv.getContext('2d');
  const W = {}, IMG = {};
  const FX = CENA.FX, FY = CENA.FY;   // quanto a loja cresceu para a frente (x) e para o lado (y)
  let vista = 'dentro';
  let NF = null, NF_OK = true;
  function nomeFachada() { const n = nomeLoja(); if (n !== NF) { NF = n; NF_OK = CENA.pintaNome(n); T3D.esquece(CENA.fora()); } return NF_OK; }
  let NB = null;
  function invalidar() { for (const k in W) if (/^(base|balc|anexo|g\||fora)/.test(k)) { T3D.esquece(W[k]); if (W[k]._corte) T3D.esquece(W[k]._corte); delete W[k]; } }
  function mundo(k) {
    if (W[k]) return W[k];
    const up = S ? S.up : {};
    if (k === 'base') { if (ehBarraca()) { CENA.nomeBarraca(nomeLoja()); NB = nomeLoja(); } W[k] = CENA.base(up); if (!ehBarraca()) W[k].sala = { x0: 2, y0: 2, x1: 41 + FX, y1: 39 + FY, z: 5 }; }
    else if (k === 'balc') W[k] = CENA.camadaBalcao(up);
    else if (k === 'anexoF') W[k] = CENA.anexo(up, 0);   // a casa do lado vista da rua (a fachada de fora não cresceu)
    else if (k === 'anexo') { W[k] = CENA.anexo(up); if (!ehBarraca()) W[k].sala = up.casa ? { x0: 2, y0: 2, x1: 41 + FX, y1: 23, z: 5 } : { tudo: 2, z: 5 }; }
    else if (k === 'fora') W[k] = CENA.fora(up);
    else if (k[0] === 'g') W[k] = CENA.camadaGondola(k.split('|').slice(1).map(t => { const [v, id, n] = t.split(':'); return [v, id, +n / 6]; }));
    else { const [, v, id, n] = k.split(':'); W[k] = CENA.camadaVaga(v, id, +n / 6); }
    return W[k];
  }
  // o canvas do jogo tem o tamanho do palco, em "pixels de arte" (cada um vale PXS pixels de tela)
  const PXS = 2;
  const quadro = (() => { const q = document.createElement('div'); q.className = 'quadro'; cv.before(q); q.append(cv, $('#ui')); return q; })();
  function dimensiona() {
    const pa = $('#palco'), largo = matchMedia('(min-width:1000px)').matches || CEL.on();
    const Wp = pa.clientWidth, Hp = largo ? pa.clientHeight : Wp * 0.72;
    if (!Wp || !Hp) return;
    const w = Math.max(160, Math.round(Wp / PXS)), h = Math.max(110, Math.round(Hp / PXS));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; ajustaQuadro(); }
  }
  function ajustaQuadro() {
    const pa = $('#palco'), cw = cv.width, ch = cv.height;
    if (!cw || !ch) return;
    const largo = matchMedia('(min-width:1000px)').matches || CEL.on();
    const Wd = pa.clientWidth, H = largo ? pa.clientHeight : Wd * ch / cw;
    const k = Math.min(Wd / cw, H / ch);
    quadro.style.width = Math.floor(cw * k) + 'px'; quadro.style.height = Math.floor(ch * k) + 'px';
    if (!largo) pa.style.height = '';
  }
  addEventListener('resize', () => { dimensiona(); ajustaQuadro(); });
  new ResizeObserver(() => { dimensiona(); ajustaQuadro(); }).observe($('#palco'));
  let ceuPalco = '';
  function pintaPalco(ceu) { const g = `linear-gradient(180deg,${ceu[0]} 0 25%,${ceu[1]} 25% 50%,${ceu[2]} 50% 75%,${ceu[3]} 75%)`; if (g !== ceuPalco) { ceuPalco = g; $('#palco').style.background = g; } }
  function aplicaVista() {
    dimensiona(); ajustaQuadro();
    const bv = $('#bVista'); bv.classList.toggle('fora', vista === 'fora'); $('#bVistaT').textContent = vista === 'fora' ? 'Ver por dentro' : ehBarraca() ? 'Ver a orla' : 'Ver a rua'; bv.setAttribute('aria-label', $('#bVistaT').textContent);
  }
  const preparaCanvas = aplicaVista;
  const tela = (x, y, z) => T3D.tela(x, y, z, cv.width, cv.height);
  // quantos pixels do canvas valem o que antes valia um pixel do motor antigo (para distâncias de clique)
  const ESC = () => T3D.escala(cv.width) * Math.SQRT1_2 / A;
  const OYA = -CENA.OY;   // o anexo é um mundo à parte, OY voxels para trás (y negativo)
  const noAnexo = e => e.vy < 2 && e.vx < 42 + FX;
  // a caixa justa do que tem dentro de um mundo (para enquadrar a câmera)
  function caixaCheia(w) {
    if (w._bb) return w._bb;
    let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let z = 0; z < w.NZ; z++) for (let y = 0; y < w.NY; y++) for (let x = 0; x < w.NX; x++) if (w.col[w.I(x, y, z)]) {
      if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (z < b[2]) b[2] = z; if (x + 1 > b[3]) b[3] = x + 1; if (y + 1 > b[4]) b[4] = y + 1; if (z + 1 > b[5]) b[5] = z + 1;
    }
    return (w._bb = b);
  }
  const YAW = { '+x': 0, '+y': Math.PI / 2, '-x': Math.PI, '-y': -Math.PI / 2 };
  function boneco(spec, dir, x, y, anda, dono, pose) {
    return T3D.figura(dono || spec, JSON.stringify(spec), () => G3.partes(spec), [x, y, 2], YAW[dir] || 0, { anda, ...(pose || {}) });
  }
  const CEU = {
    manha: ['#f7c59f', '#f9d3ae', '#fbe0bd', '#fdeccd'], meio: ['#7ec8ec', '#93d2ef', '#a9dcf2', '#c2e7f5'],
    tarde: ['#ef8569', '#f4a06f', '#f8bb7e', '#fbd59a'], noite: ['#141c36', '#1b2546', '#222f57', '#2b3a68']
  };
  function presetAgora() {
    if (!S || fase === 'inicio') return 'meio';
    if (fase === 'preparo') return 'manha';
    if (fase === 'noite' || fase === 'conta' || fase === 'fecha') return 'noite';
    const h = S.min / 60;
    return h < 8.5 ? 'manha' : h < 15 ? 'meio' : h < 18 ? 'tarde' : 'noite';
  }
  const nivel = id => Math.min(6, Math.ceil((S.prat[id] || 0) / PRAT * 6));
  // o caixote (ou a sacola do iVexadin) que você leva na cabeça, em voxel
  const CXT = {};
  function caixoteM(k) {
    if (CXT[k]) return CXT[k];
    const w = VF.World(6, 6, 5);
    if (k === 'sacola') { w.box(1, 1, 0, 4, 4, 4, '#f07a2a'); w.box(1, 1, 2, 4, 4, 2, '#ffd23a'); }
    else { w.box(0, 0, 0, 5, 5, 2, '#c98a4a'); w.box(0, 0, 1, 5, 5, 1, '#9a6236'); w.box(1, 1, 3, 4, 4, 3, k === 'vazio' ? '#c98a4a' : PROD[k].cor[0]); }
    return (CXT[k] = w);
  }
  // o anexo perde as duas últimas fileiras (que a loja já cobre), para o chão não brigar
  const paraFora = (x, y) => [x >= 40 + FX ? x - FX : x * 40 / (40 + FX), y <= 16 ? y : y >= 36 + FY ? y - FY : 16 + (y - 16) * 20 / (20 + FY)];
  function anexoCorte(a) {
    if (a._corte) return a._corte;
    const w = VF.World(a.NX, a.NY - 2, a.NZ);
    for (let z = 0; z < a.NZ; z++) for (let y = 0; y < a.NY - 2; y++) for (let x = 0; x < a.NX; x++) { const i = a.I(x, y, z), j = w.I(x, y, z); w.col[j] = a.col[i]; w.emi[j] = a.emi[i]; }
    w.lamps = a.lamps; w.sala = a.sala; a._corte = w; return w;
  }
  let antesD = performance.now();
  function desenha() {
    const agora = performance.now(), dt = Math.min(0.1, (agora - antesD) / 1000); antesD = agora;
    dimensiona();
    const pr = presetAgora(), ceu = CEU[pr];
    pintaPalco(ceu);
    for (let i = 0; i < 4; i++) { cx.fillStyle = ceu[i]; cx.fillRect(0, i * cv.height / 4, cv.width, cv.height / 4 + 1); }
    if (!T3D.ok) return;
    T3D.luz(pr); T3D.comeca(dt);
    let todos = clientes.concat(passantes), bb;
    // a vizinhança (só na bodega): mesmo mundo nas duas vistas; a vista de dentro usa x de fora - 6
    if (!ehBarraca()) {
      const fora = vista === 'fora', dx = fora ? 0 : -6, ex = fora ? 0 : FX, ey = fora ? 0 : FY;
      T3D.poe(VIZ.mundo(ex, ey), [VIZ.X0 + dx, VIZ.Y0, 0]);
      T3D.poe(VIZ.remendo(vista, ex, ey), [VIZ.LOJA[0] + dx, VIZ.LOJA[2], 0], { lamps: false });
      T3D.poe(anexoCorte(mundo(fora ? 'anexoF' : 'anexo')), [dx + 6, OYA, 0]);
    } else if (vista !== 'fora') {
      // a orla em volta da barraca: avenida, calçadão, areia, mar e as barracas vizinhas
      const o = VIZ.orla(); T3D.poe(o, [o.X0 - 6, o.Y0, 0]);
    }
    if (vista === 'fora') {
      const f = mundo('fora'); T3D.poe(f, [0, 0, 0], { cena: true }); bb = ehBarraca() ? caixaCheia(f) : [-6, -26, 0, 84, 74, 30];
      if (!ehBarraca() && S) T3D.figura('caramelo', 'caramelo', G3.caramelo, S.hoje && S.hoje.chove && fase === 'expediente' ? [51, 30, 2] : [48, 50, 2], 0, { feliz: todos.some(e => e.vx != null && Math.hypot(e.vx - 51, e.vy - 50) < 7) });
      // a vista da rua mostra a fachada no tamanho antigo: quem está na calçada é desenhado no lugar equivalente
      todos = ehBarraca() ? [] : todos.filter(e => e.x >= 42 + FX);
      for (const e of todos) { const [ox, oy] = paraFora(e.x, e.y); e.vx = ox + 6; e.vy = oy; e.vd = e.dir; }
      for (const e of clientes) if (e.x < 42 + FX) e.vx = null;
    } else {
      for (const e of todos) { e.vx = e.x; e.vy = e.y; e.vd = e.dir; }
      if (S && ehBarraca() && NB !== null && NB !== nomeLoja()) invalidar();
      const b = mundo('base'); T3D.poe(b, [0, 0, 0], { cena: true }); bb = caixaCheia(b).slice();
      // enquadra a loja e a calçada (a rua e a vizinhança ficam para o zoom e o arrasto)
      bb[0] = Math.max(bb[0], 0); bb[1] = Math.max(bb[1], 0); bb[3] = Math.min(bb[3], 54 + FX); bb[4] = Math.min(bb[4], 50 + FY);
      if (!ehBarraca()) {
        const ba = caixaCheia(mundo('anexo')); bb[1] = Math.min(bb[1], ba[1] + OYA); bb[5] = Math.max(bb[5], ba[5]);
      }
    }
    if (S && vista === 'dentro') {
      for (const v of VAGAS) {
        const id = S.loja[v.id]; if (!id || !vagaOk(v)) continue;
        if (v.id[0] === 'a') { if (S.up.casa) T3D.poe(mundo('v:' + v.id + ':' + id + ':' + nivel(id)), [0, OYA, 0], { lamps: false }); }
        else if (v.id[0] !== 'o') T3D.poe(mundo('v:' + v.id + ':' + id + ':' + nivel(id)), [0, 0, 0], { lamps: false });
      }
      if (S.up.gondola) {
        const gond = VAGAS.filter(v => v.id[0] === 'o' && S.loja[v.id] && vagaOk(v)).map(v => v.id + ':' + S.loja[v.id] + ':' + nivel(S.loja[v.id]));
        T3D.poe(mundo('g|' + gond.join('|')), [0, 0, 0], { lamps: false });
      }
      T3D.poe(mundo('balc'), [0, 0, 0], { lamps: false });
    }
    // a câmera olha para o meio do que está em cena e abre o suficiente para caber tudo
    const alvo = [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2, (bb[2] + bb[5]) / 2 * 0.6];
    T3D.mira(alvo, T3D.enquadra(bb, cv.width, cv.height, 1.03), !desenha.ja); desenha.ja = true;
    if (S) {
      for (const e of todos) {
        if (e.vx == null) continue;
        if (e.veiculo) e.ret = montadoB(e);
        else e.ret = boneco(e.spec, e.vd, e.vx, e.vy, e.andando, e);
      }
      if (vista === 'dentro' && (fase === 'expediente' || fase === 'preparo' || fase === 'inicio')) {
        J.ret = boneco(specJog(), J.dir, J.x, J.y, J.andando, J, { leva: !!J.leva });
        if (J.leva) T3D.poe(caixoteM(J.leva === 'sacola' ? 'sacola' : PROD[J.leva] ? J.leva : 'vazio'), [J.x - 3, J.y - 3, 2 + G3.partes(specJog()).alto * 0.5 - 0.5], { lamps: false });
      }
      if (vista === 'dentro' && fase === 'expediente') for (const F of equipe) {
        F.ret = boneco(F.spec, F.dir, F.x, F.y, F.andando, F, { leva: !!F.leva });
        if (F.leva) T3D.poe(caixoteM(PROD[F.leva] ? F.leva : 'vazio'), [F.x - 3, F.y - 3, 2 + G3.partes(F.spec).alto * 0.5 - 0.5], { lamps: false });
      }
      if (vista === 'dentro' && (fase === 'noite' || fase === 'conta')) boneco(specJog(), '+x', 48 + FX, 29, false, 'noite');
      if (vista === 'dentro' && !ehBarraca()) {
        // o Caramelo: dorme na calçada; com chuva entra e deita perto da porta; abana o rabo para quem passa perto
        const chove = S.hoje && S.hoje.chove && fase === 'expediente', [cx0, cy0] = chove ? [44, 8] : [44 + FX, 41 + FY];
        const perto = todos.some(e => e.vx != null && Math.hypot(e.vx - cx0 - 3, e.vy - cy0) < 7);
        T3D.figura('caramelo', 'caramelo', G3.caramelo, [cx0, cy0, 2], chove ? Math.PI * 0.75 : 0, { feliz: perto, dorme: fase === 'noite' || fase === 'conta' });
      }
    }
    const gl = T3D.desenha(dt, cv.width, cv.height);
    if (gl) { cx.save(); cx.translate(cv.width, 0); cx.scale(-1, 1); cx.drawImage(gl, 0, 0); cx.restore(); }
    if (S && S.hoje && S.hoje.chove && fase === 'expediente') chuva();
  }
  function montadoB(e) {
    const dir = e.vd[1] === 'y' ? e.vd : (e.dir[1] === 'y' ? e.dir : '+y');
    // o veículo é voxel de 20 cm (sem gente); o entregador é a figura nova, sentada por cima
    const m = CENA.montado(e.veiculo, e.spec, dir, true), bob = e.andando && (passo & (e.veiculo === 'jegue' ? 16 : 4)) ? 0.6 : 0;
    const d = [e.vx - m.pe[0], e.vy - m.pe[1], 2 + bob];
    const r = T3D.poe(m, d, { ret: true, lamps: false }), a = m.assento;
    T3D.figura(e, JSON.stringify(e.spec), () => G3.partes(e.spec), [d[0] + a[0], d[1] + a[1], d[2] + a[2] - 1], YAW[dir], { sentado: e.veiculo, anda: e.andando });
    return r;
  }
  const gotas = Array.from({ length: 140 }, () => [Math.random(), Math.random(), rnd(0.6, 1)]);
  function chuva() {
    cx.fillStyle = 'rgba(40,60,100,.18)'; cx.fillRect(0, 0, cv.width, cv.height);
    cx.strokeStyle = 'rgba(220,235,255,.55)'; cx.lineWidth = 1; cx.beginPath();
    for (const g of gotas) {
      g[1] = (g[1] + 0.012 * g[2]) % 1;
      const x = g[0] * cv.width, y = g[1] * cv.height;
      cx.moveTo(x, y); cx.lineTo(x - 2, y + 6);
    }
    cx.stroke();
  }

  // ===== câmera: arrastar gira, rodinha dá zoom, Q e E giram 90° =====
  const cam3 = { x: 0, y: 0, arrasta: false, moveu: false, ativo: false };
  // toque (celular): um dedo arrasta a cena, pinça aproxima, dois dedos arrastando para o lado giram
  const dedos = new Map(); let pin = null;
  const pinca = () => { const [a, b] = [...dedos.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  cv.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'touch') return; dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); if (dedos.size === 2) { pin = pinca(); cam3.ativo = false; cam3.moveu = true; } });
  addEventListener('pointermove', ev => {
    if (!dedos.has(ev.pointerId)) return; dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (dedos.size !== 2 || !pin) return;
    const p2 = pinca(), q = cv.getBoundingClientRect();
    if (pin.d > 10 && Math.abs(p2.d / pin.d - 1) > 0.01) T3D.zoomEm(p2.d / pin.d, (p2.x - q.left) / q.width, (p2.y - q.top) / q.height, cv.width, cv.height);
    T3D.giraLivre((p2.x - pin.x) * 0.01); pin = p2;
  });
  const soltaDedo = ev => { dedos.delete(ev.pointerId); if (dedos.size < 2) pin = null; if (!dedos.size && cam3.moveu) { cam3.engole = true; setTimeout(() => { cam3.engole = false; }, 50); } };
  addEventListener('pointerup', soltaDedo); addEventListener('pointercancel', soltaDedo);
  cv.addEventListener('pointerdown', ev => { if (ev.button !== 0 && ev.button !== 2) return; if (ev.pointerType === 'touch' && dedos.size > 1) return; cam3.ativo = true; cam3.pan = ev.button === 2 || ev.shiftKey || ev.pointerType === 'touch'; cam3.x = ev.clientX; cam3.y = ev.clientY; cam3.moveu = false; });
  addEventListener('pointermove', ev => {
    if (!cam3.ativo) return;
    const dx = ev.clientX - cam3.x, dy = ev.clientY - cam3.y;
    if (!cam3.moveu && Math.hypot(dx, dy) > 6) { cam3.moveu = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) { } }
    if (!cam3.moveu) return;
    const q = cv.getBoundingClientRect(), k = cv.width / q.width;
    if (cam3.pan) T3D.arrasta(dx * k, dy * k, cv.width); else T3D.giraLivre(dx * 0.008);
    cam3.x = ev.clientX; cam3.y = ev.clientY; cv.style.cursor = 'grabbing';
  });
  addEventListener('pointerup', () => { if (cam3.ativo && cam3.moveu) { cam3.engole = true; setTimeout(() => { cam3.engole = false; }, 50); cv.style.cursor = ''; } cam3.ativo = false; });
  cv.addEventListener('click', ev => { if (cam3.engole) { ev.stopImmediatePropagation(); cam3.engole = false; } }, true);
  cv.addEventListener('contextmenu', ev => ev.preventDefault());
  cv.addEventListener('wheel', ev => { ev.preventDefault(); const q = cv.getBoundingClientRect(); T3D.zoomEm(ev.deltaY < 0 ? 1.12 : 1 / 1.12, (ev.clientX - q.left) / q.width, (ev.clientY - q.top) / q.height, cv.width, cv.height); }, { passive: false });
  addEventListener('keydown', ev => {
    if (ev.target.closest && ev.target.closest('input,textarea,select')) return;
    if (ev.key === 'q' || ev.key === 'Q') T3D.gira(Math.PI / 2);
    else if (ev.key === 'e' || ev.key === 'E') T3D.gira(-Math.PI / 2);
  });
  {
    const g = document.createElement('div'); g.className = 'cam-bts';
    g.innerHTML = '<button type="button" class="cam-bt" data-g="1" aria-label="Girar para a esquerda (Q)" title="Girar (Q)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M3 3v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
      + '<button type="button" class="cam-bt" data-z="1" aria-label="Voltar a câmera ao normal" title="Câmera normal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5 M12 12v9 M12 12L4 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>'
      + '<button type="button" class="cam-bt" data-zm="0.8" aria-label="Afastar a câmera" title="Afastar (rodinha do mouse)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M7.5 10.5h6M15.5 15.5l5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>'
      + '<button type="button" class="cam-bt" data-zm="1.25" aria-label="Aproximar a câmera" title="Aproximar (rodinha do mouse)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M7.5 10.5h6M10.5 7.5v6M15.5 15.5l5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>'
      + '<button type="button" class="cam-bt" data-g="-1" aria-label="Girar para a direita (E)" title="Girar (E)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-3-6.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M21 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    $('#palco').append(g);
    g.onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.zm) T3D.zoom(+b.dataset.zm);
      else if (b.dataset.g) T3D.gira(+b.dataset.g * Math.PI / 2);
      else { const c = T3D.cam, volta = Math.round((c.azAlvo - Math.PI / 4) / (2 * Math.PI)) * 2 * Math.PI; c.azAlvo = Math.PI / 4 + volta; c.zoomAlvo = 1; c.panAlvo = [0, 0, 0]; }
    };
  }
  if (!T3D.init()) { const c = $('#carregando'); if (c) { c.hidden = false; c.textContent = 'Este navegador não conseguiu abrir o 3D (WebGL).'; } }

  // ===== gente andando =====
  const L = CENA.L;
  let clientes = [], passantes = [], seq = 0, passo = 0;
  const J = { x: L.caixa[0], y: L.caixa[1], dir: '+y', andando: false, espera: 0, fila: [] };
  function anda(e, dt, vel) {
    vel *= 1.2;   // a loja ficou maior: todo mundo anda um pouco mais ligeiro para o dia render igual
    e.andando = false;
    while (e.path && e.path.length && dt > 0) {
      const [tx, ty] = e.path[0], dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
      if (d < 0.01) { e.path.shift(); continue; }
      e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '+x' : '-x') : (dy > 0 ? '+y' : '-y');
      const s = Math.min(d, vel * dt);
      e.x += dx / d * s; e.y += dy / d * s; dt -= s / vel; e.andando = true;
      if (s >= d) e.path.shift();
    }
    return !e.path || !e.path.length;
  }
  // caminho dentro da loja: passa pelo corredor do meio (y = 20) para não atravessar o caixa
  const atras = q => S && S.up.gondola && q[0] > 15.8 && q[0] < 24 && q[1] < 17;
  // com a casa do lado: entra e sai do anexo pela passagem (x = 14), andando pelo corredor do anexo (y = -10)
  const PX = 14, AY = -10, noA = q => q[1] < 2;
  function rota(de, para) {
    if (!noA(de) && !noA(para)) return rotaLoja(de, para);
    if (noA(de) && noA(para)) return [[de[0], AY], [para[0], AY], para];
    if (noA(para)) return rotaLoja(de, [PX, 24]).concat([[PX, 3], [PX, AY], [para[0], AY], para]);
    return [[de[0], AY], [PX, AY], [PX, 3], [PX, 24]].concat(rotaLoja([PX, 24], para));
  }
  const saiAnexo = c => [[c.x, AY], [PX, AY], [PX, 3], [PX, 24]];
  function rotaLoja(de, para) {
    // bodega: atrás do balcão (perto da porta) só se entra e sai pela ponta de dentro (x = 27)
    if (L.atras && (L.atras(de) || L.atras(para))) {
      const A = L.atras(de), Bq = L.atras(para);
      if (A && Bq) return [para];
      const K = 27 + FX, Y = 24 + FY;
      if (A) return [[K, de[1]], [K, Y]].concat(rotaLoja([K, Y], para));
      return rotaLoja(de, [K, Y]).concat([[K, para[1]], para]);
    }
    const p = [];
    const CY = 24 + FY;   // o corredor na frente do balcão
    if (de[1] > CY + 4 || para[1] > CY + 4 || atras(de)) p.push([de[0] > 24 + FX ? 36 + FX : atras(de) ? 24.5 : de[0], atras(de) ? 24 : CY]);
    if (atras(de)) p.unshift([24.5, de[1]]);
    if (atras(para)) { p.push([24.5, 24], [24.5, para[1]]); }
    else p.push([para[0], Math.min(para[1], CY)]);
    p.push(para);
    return p;
  }

  // ===== o dia =====
  let fase = 'inicio', vel = 1, pausado = false, decidindo = null, fila = [], dicaVista = {};
  function sorteiaClima() {
    const a = S.amanha;
    let real = a.real || (Math.random() < 0.55 ? 'sol' : Math.random() < 0.6 ? 'nublado' : 'chuva');
    if (a.chuva && Math.random() < 0.85) real = 'chuva';
    const prev = a.prev || (Math.random() < 0.8 ? real : pick(['sol', 'nublado', 'chuva'].filter(c => c !== real)));
    S.hoje = { mare: pick([10, 11, 12, 13, 14, 15]), clima: real, prev, cafeCaro: a.cafeCaro, festa: a.festa, radio: a.radio, atacarejo: a.atacarejo, conc: a.conc, chove: false };
    S.amanha = {};
  }
  // dificuldade do dia: cresce devagar até o dia 15; dia ruim ontem dá uma folga
  function dificuldade() {
    const ult = S.hist && S.hist[S.hist.length - 1], ruim = ult && ult.lucro < 0;
    return { mov: (1 + Math.min(0.6, (S.dia - 1) * 0.04)) * (ruim ? 0.85 : 1), pac: 1 - Math.min(0.2, (S.dia - 1) * 0.015) + (ruim ? 0.08 : 0), folga: !!ruim };
  }
  // picos: três ondas por dia com fila de verdade, avisadas antes
  const PICOS_B = [[7, 'Pico do café da manhã'], [12, 'Pico do almoço'], [17.25, 'Pico da saída do trabalho']];
  const PICOS_P = [[10, 'Pico da manhã de praia'], [13, 'Pico do sol a pino'], [16, 'Pico do fim de tarde']];
  function geraChegadas() {
    const DF = dificuldade(); S.dif = DF;
    const h = S.hoje, mult = DF.mov * cartaEf('mult', 1) * (0.7 + S.fama / 100 * 0.6) * (h.clima === 'chuva' ? 0.75 : h.clima === 'nublado' ? 0.95 : 1) * (S.up.letreiro ? 1.15 : 1) * (h.festa ? 1.25 : 1) * (h.radio ? 1.2 : 1) * (sab('povo') ? 1.05 : 1) * (h.vizinho || 1) * efeitoCap() * (S.up.andar ? (ehBarraca() ? 1.15 : 1.1) : 1) * (S.up.deck ? 1.08 : 1);
    const lista = [];
    const PRAIA = [0.4, 0.6, 0.9, 1.2, 1.4, 1.5, 1.5, 1.4, 1.2, 1, 0.8, 0.5, 0.3, 0.2];
    const clB = h.clima === 'sol' ? 1.1 : h.clima === 'chuva' ? 0.85 : 0.95;   // v70: chuva traz quem se abriga na palha
    CHEGADAS.forEach((r0, i) => {
      const mare = ehBarraca() && h.mare && 6 + i >= h.mare && 6 + i < h.mare + 2 ? 0.45 : 1;
      const r = ehBarraca() ? r0 * PRAIA[i] * clB * mare * 1.05 : r0;
      let n = 0, L2 = Math.exp(-r * mult), p = Math.random();
      while (p > L2) { n++; p *= Math.random(); }
      for (let k = 0; k < n; k++) lista.push({ t: (6 + i) * 60 + rnd(0, 60) });
    });
    lista.push({ t: 6 * 60 + rnd(12, 30), fixo: 'socorro' });
    lista.push({ t: 17 * 60 + rnd(10, 50), fixo: 'biu' });
    if (S.dia % 2 === 1) lista.push({ t: 10 * 60 + rnd(0, 40), fixo: 'zefa' });
    if (S.dia % 3 === 2) lista.push({ t: 12 * 60 + rnd(0, 60), fixo: 'lucicleide' });
    S.raroHoje = null;
    if (S.dia >= 3 && Math.random() < (S.dia === 3 ? 1 : 0.4) + (sab('raro') ? 0.2 : 0)) {
      const falta = RAROS.filter(r => !temFig(r.id)), r = falta.length && Math.random() < 0.75 ? pick(falta) : pick(RAROS);
      S.raroHoje = r.id; lista.push({ t: rnd(9, 16) * 60 + rnd(0, 50), raro: r.id });
    }
    S.picos = (ehBarraca() ? PICOS_P : PICOS_B).map(([hh, nome]) => {
      const t0 = hh * 60, n = Math.round((3 + Math.random() * 2) * DF.mov * (h.festa ? 1.3 : 1) * (h.clima === 'chuva' ? 0.7 : 1));
      for (let k = 0; k < n; k++) lista.push({ t: t0 + rnd(0, 22), pico: true });
      return { t: t0, nome, avisou: false, n };
    });
    S.chegadas = lista.sort((a, b) => a.t - b.t);
    S.evento = null;
    S.chuvaHora = h.clima === 'chuva' ? rnd(9, 14) * 60 : null;
  }
  const HORA = {
    pao: h => h < 9 ? 5 : h >= 16 && h < 19 ? 3 : 0.6,
    manha: h => h < 9.5 ? 3 : h < 11 ? 1 : 0.5,
    almoco: h => h >= 10.5 && h < 14 ? 2.6 : 0.6,
    tarde: h => h >= 14 && h < 18 ? 2.6 : 0.6,
    fim: h => h >= 16 && h < 19.5 ? 2.6 : 0.6,
    manhaFim: h => h < 9.5 || (h >= 16 && h < 19.5) ? 2.2 : 0.6,
    manhaTarde: h => h < 10 || (h >= 15 && h < 18) ? 2.2 : 0.6,
    almocoTarde: h => h >= 11 && h < 18 ? 2 : 0.6,
    flat: () => 1,
    praia: h => h >= 9 && h < 16 ? 2.2 : 0.6,
    tardePraia: h => h >= 13 && h < 18 ? 2.4 : 0.7,
    manhaPraia: h => h < 11 ? 2.4 : 0.6
  };
  function peso(id, h) {
    const p = PROD[id], cl = S.hoje.clima;
    let w = p.dem * HORA[p.hora](h) * (cl === 'sol' ? p.sol || 1 : cl === 'chuva' ? p.chuva || 1 : 1);
    if (!vagaDe(id)) w *= 0.3;
    const dm = cartaEf('dem', {});
    return w * (S.hoje.ponta === id ? 2 : 1) * (emPromo(id) ? 2.2 : 1) * (S.hoje.conc === id ? 0.5 : 1) * (dm[id] != null ? dm[id] : dm[p.cat] != null ? dm[p.cat] : 1) * (id === 'cafe' ? cartaEf('cafe', 1) : 1);
  }
  // equilíbrio (v67): na bodega o vizinho faz a feirinha (2 a 4 itens); na praia é um coco e olhe lá
  function cesta() {
    const p = Math.random();
    return ehBarraca() ? (p < 0.3 ? 1 : p < 0.79 ? 2 : 3) : (p < 0.15 ? 1 : p < 0.6 ? 2 : p < 0.95 ? 3 : 4);
  }
  // a barraca paga o gelo do isopor todo dia: mais sol, mais gelo
  const GELO = { sol: 15, nublado: 10, chuva: 3 };
  function escolheItens(n) {
    const h = S.min / 60, it = [];
    for (let k = 0; k < n; k++) {
      const ps = ORDEM.map(id => it.includes(id) ? 0 : peso(id, h)), tot = ps.reduce((a, b) => a + b, 0);
      let r = Math.random() * tot;
      for (let i = 0; i < ORDEM.length; i++) { r -= ps[i]; if (r <= 0) { it.push(ORDEM[i]); break; } }
    }
    return it;
  }
  const emPromo = id => !!(S.promos && S.promos.includes(id));
  const tardeCarta = () => { const t = cartaEf('tarde', null); return t && fase === 'expediente' && S.min >= t.h * 60 ? t : null; };
  const precoEf = id => { const t = tardeCarta(); return Math.max(1, Math.round((S.preco[id] - (emPromo(id) ? 1 : 0)) * (t ? t.preco : 1))); };
  function specAleatorio() {
    const roupa = pick(['camisa', 'camisa', 'regata', 'vestido']);
    const estilo = pick(['curto', 'curto', 'longo', 'coque', 'careca', 'bone', 'cacheado', 'chuquinhas', 'trancas', 'blackpower', 'rabo', 'chapeu']);
    const c1 = pick(ROUPAS);
    return {
      pele: pick(PELES), roupa, c1, c2: Math.random() < 0.4 ? pick(ROUPAS.filter(c => c !== c1)) : (estilo === 'bone' ? pick(ROUPAS) : undefined),
      padrao: Math.random() < 0.5 ? 'listra' : 'pontos',
      perna: roupa === 'vestido' ? 'nada' : pick(['bermuda', 'bermuda', 'calca', 'saia']), cp: pick(['#2a5aa6', '#2f2f33', '#b59a6a', '#3f8f73', '#f3eee2']),
      cabelo: pick(CABELOS), estilo, chinelo: pick(['#2f2f33', '#e86a92', '#2a5aa6', '#f2c230', '#f4f4f0']),
      extra: Math.random() < 0.15 ? 'sacola' : Math.random() < 0.1 ? 'oculos' : undefined,
      corpo: pick(['normal', 'normal', 'normal', 'cheinho', 'forte']), rosto: Math.random() < 0.3 ? pick(['bigode', 'barba', 'cavanhaque']) : 'nada', aces: Math.random() < 0.15 ? pick(['brinco', 'escuros']) : 'nada'
    };
  }
  // ===== falas cômicas: o povo comenta tudo, dentro e fora da loja =====
  const FALAS = {
    entra: {
      bodega: ['Ô de casa!', 'Oxe, cadê todo mundo?', 'Eita, que calor!', 'Mainha mandou eu vir aqui.', 'Só vim olhar, viu?', 'Tem pão quentinho?', 'Bença, Dona Mainha não tá não?', 'Chegou a fofoca do dia!'],
      barraca: ['Ô moço, tem coco gelado?', 'Que sol arretado!', 'Tô com a boca seca!', 'Sombra! Graças a Deus!', 'Areia no pé até a alma.', 'Bom dia, praia!', 'Vim só molhar a garganta.', 'O mar tá uma piscina hoje!']
    },
    olha: {
      bodega: ['Isso aqui tava mais barato ano passado.', 'Vou levar dois que a sogra vem.', 'Hmm, tá na validade, né?', 'Meu marido pediu esse, sei nem pra quê.', 'Esse aqui eu conheço!', 'Oxe, mudou a embalagem?', 'Deixa eu ver o preço... vixe.', 'Pronto, já esqueci o que vim buscar.'],
      barraca: ['Esse coco é do grande?', 'Vou levar pra família toda!', 'Protetor? Já tô vermelho, né?', 'Cocada de coco mesmo, é?', 'Me dá força pra voltar pro mar.', 'Que cheiro bom de queijo assado!', 'Tô de dieta... amanhã.', 'Esse óculos me deixa chique?']
    },
    fila: {
      bodega: ['Kkkkk', 'Viu a novela ontem?', 'Menino, nem te conto...', 'Tá quente demais hoje.', 'Hahaha, deixe de conversa!', 'Vai chover, é?', 'A filha de Zefa tá namorando!', 'Meu cachorro comeu meu chinelo.', 'O ônibus atrasou de novo.', 'Tô aqui desde ontem, viu? Brincadeira!'],
      barraca: ['Kkkkk', 'Olha o tamanho daquela onda!', 'Esqueci a canga no carro.', 'Tem lugar na sombra ainda?', 'Painho dormiu na cadeira de novo.', 'Hahaha, tu tá vermelho que nem camarão!', 'Daqui a pouco a maré sobe.', 'Bora pro picolé depois?']
    },
    caixa: ['Tem troco pra cinquenta?', 'Arredonda pra baixo, vai!', 'Peraí que a moeda tá no fundo da bolsa.', 'Passa no cartão? Brincadeira, é dinheiro.', 'Vixe, tudo isso?', 'Ainda bem que hoje é dia de pagamento.'],
    passa: {
      bodega: ['Bom dia!', 'Kkkkkk', 'Eita sol quente!', 'Vai pra praia, é?', 'Ô, sumido!', 'Hoje tem jogo!', 'Hahaha, deixe de onda!', 'Tá barato o pão aí?', 'Cuidado com o buraco!', 'Mainha tá chamando!'],
      barraca: ['Bom dia!', 'Kkkkkk', 'Olha a água de coco!', 'Correndo é que se emagrece!', 'Vamo dar um mergulho?', 'Esqueci o protetor, vixe!', 'Hoje o mar tá bom!', 'Ô, sumido! Tá moreno, hein!', 'Picolé, picolé!', 'Cuidado com a bicicleta!']
    },
    // conversas de dois passantes: um fala, o outro responde
    dupla: {
      bodega: [['Tu viu o preço do gás?', 'Vi não, e nem quero ver!'], ['Vai pro forró hoje?', 'Só se a patroa deixar.'], ['Comprei uma rede nova!', 'Rede nova, cochilo novo!'], ['Cadê o dinheiro que tu me deve?', 'Que dinheiro? Kkkkk'], ['Choveu lá em casa ontem.', 'Aqui nem uma gota!'], ['Sabe quem casou?', 'Conta logo, mulher!']],
      barraca: [['A água tá fria?', 'Tá não, entra logo!'], ['Bora correr até o Cabo Branco?', 'Bora... amanhã.'], ['Passei protetor, juro!', 'E esse vermelhão aí?'], ['Olha os golfinhos!', 'É um saco plástico, abestado.'], ['Hoje eu como três tapiocas.', 'E ainda vem dizer que tá de dieta!'], ['A maré subiu rápido!', 'Corre que a canga tá molhando!']]
    }
  };
  const fala = k => pick(FALAS[k][NEG] || FALAS[k]);
  const saudacao = () => S.min < 12 * 60 ? 'Bom dia!' : S.min < 18 * 60 ? 'Boa tarde!' : 'Boa noite!';
  function ficha(nome) { S.fichas = S.fichas || {}; return S.fichas[nome] || (S.fichas[nome] = { visitas: 0, gastou: 0, log: [] }); }
  const mudaFama = d => { if (d > 0 && fase === 'expediente') d *= cartaEf('famaX', 1); S.fama = clamp(S.fama + d, 0, 100); };

  function chega(ch) {
    const fx = ch.fixo && FIXOS[ch.fixo], ra = ch.raro && RAROS.find(r => r.id === ch.raro);
    if (clientes.filter(c => c.estado !== 'saindo').length >= (ra ? 11 : 9)) { S.st.lotado++; return; }
    const tipo = ra ? (ra.tipo || 'comum') : fx ? (fx.tipo || 'fixo') : (() => { const r = Math.random(); return r < 0.12 ? 'avexado' : r < 0.24 ? 'pirangueiro' : r < 0.32 ? 'fofoqueira' : 'comum'; })();
    const pacBase = (tipo === 'avexado' ? 18 : 30) * (S.up.ventilador ? 1.25 : 1) * (tem('filtro') ? 1.1 : 1) * cartaEf('pac', 1) * contra('pac', 1) * (ehBarraca() && S.up.guardasol ? 1.15 : 1) * (S.dif ? S.dif.pac : 1) * (sab('cair') && S.dia <= 7 ? 1.05 : 1) * (!fx && !ra && paginaCheia('rua') ? 1.05 : 1) * (ra && !ra.tipo ? 1.4 : 1);
    const ladoY = Math.random() < 0.5 ? -6 : 58 + FY;
    const c = {
      id: ++seq, fixo: ch.fixo, raro: ra ? ra.id : null, nome: fx ? fx.nome : ra ? ra.nome : null, tipo, spec: fx ? fx.spec : ra ? { ...specAleatorio(), ...ra.spec, padrao: ra.spec.padrao || 'lisa', extra: ra.spec.extra, rosto: ra.spec.rosto || 'nada', aces: ra.spec.aces || 'nada' } : specAleatorio(),
      lista: ch.fixo === 'socorro' ? (ehBarraca() ? ['coco', 'cocada'] : ['pao', 'cafe']) : ch.fixo === 'biu' ? (ehBarraca() ? ['refri', 'castanha'] : ['refri', 'flocao']) : escolheItens(ra ? (ra.quatro ? 4 : 2) : cesta()),
      querFiado: !ra && S.dia > 1 && Math.random() < (fx ? fx.fiado : 0.1) * cartaEf('fiado', 1) * contra('fiado', 1), conf: fx ? fx.conf : rnd(0.45, 0.9),
      pac: pacBase, pacMax: pacBase, x: L.calcada + 1, y: ladoY, dir: '+y', estado: 'entrando', cesta: [], saida: ladoY < 0 ? 58 + FY : -6,
      log: fx ? ficha(fx.nome).log : []
    };
    if (fx) ficha(fx.nome).visitas++;
    c.queria = c.lista.slice();
    c.path = [[L.calcada + 1, L.porta[1]], [L.porta[0] - 3, L.porta[1]]];
    clientes.push(c); SOM.fx('porta');
    if (ra) { SOM.fx('campainha'); recado('Freguês raro!', `${ra.nome} entrou na loja. ${ra.efeito} Atenda bem pra colar a figurinha.`); setTimeout(() => { if (c.estado !== 'saindo') diz(c, ra.oi, 4); }, 900); return; }
    if (fx || tipo === 'avexado' || Math.random() < 0.5) setTimeout(() => { if (c.estado !== 'saindo') dizAmb(c, fx && ch.fixo !== 'zefa' ? FIXOS[ch.fixo].oi.replace('meu filho', filhoA()) : tipo === 'avexado' ? 'Rápido, que tô atrasado!' : (Math.random() < 0.35 ? saudacao() : fala('entra'))); }, 900);
  }
  function vaiPegar(c) {
    if (!c.lista.length) return vaiFila(c);
    const id = c.lista[0];
    if (!vagaDe(id)) {
      S.querem[id] = (S.querem[id] || 0) + 1; c.lista.shift();
      diz(c, pick(['Vende ' + PROD[id].nome.toLowerCase() + ' não, é?', 'Tem ' + PROD[id].nome.toLowerCase() + '? Não? Tá bom.', 'Oxe, cadê o ' + PROD[id].nome.toLowerCase() + '?']), 2.5);
      c.estado = 'pegando'; c.espera = 1.2; return;
    }
    const [px, py] = posProd(id);
    c.estado = 'indo'; c.alvo = id; c.path = rota([c.x, c.y], [px, py]);
  }
  function pega(c) {
    const id = c.alvo;
    if ((S.prat[id] || 0) > 0) {
      if (recusaPreco(c, id)) { diz(c, 'Vixe, ' + PROD[id].nome.toLowerCase() + ' tá caro!', 2.5); S.st.caroItem++; dica('caro'); }
      else { S.prat[id]--; c.cesta.push(id); if (!c.olhou && Math.random() < 0.15) { c.olhou = true; dizAmb(c, fala('olha'), 2.8); } }
      c.lista.shift(); c.estado = 'pegando'; c.espera = 0.6;
      return;
    }
    // prateleira vazia: espera um pouco, reclama
    c.estado = 'procurando'; c.espera = 7;
    diz(c, 'Cadê o ' + PROD[id].nome.toLowerCase() + '?', 3);
    S.faltou[id] = (S.faltou[id] || 0) + 1; dica('repor');
  }
  function recusaPreco(c, id) {
    const r = precoEf(id) / PROD[id].justo, p = Math.max(0, r - 1) * 1.6 * (c.tipo === 'pirangueiro' ? 1.6 : 1) * (tem('labia') ? 0.6 : 1) * contra('recusa', 1) * cartaEf('recusa', 1) * (tardeCarta() ? 0 : 1);
    return Math.random() < p;
  }
  function vaiFila(c) {
    if (!c.cesta.length) { S.st.acabou++; mudaFama(-2); return sai(c, pick(['Não tinha nada do que eu queria.', 'Volto quando chegar, viu?'])); }
    c.estado = 'fila'; fila.push(c); reposFila();
  }
  function reposFila() {
    fila.forEach((c, i) => {
      const qx = L.filaX[Math.min(i, L.filaX.length - 1)];
      if (c.lugar === i && c.path && c.path.length) return;
      c.lugar = i;
      c.path = (c.y < 2 ? saiAnexo(c) : []).concat(L.atras ? [[qx, L.filaY]] : c.y < 33 ? [[Math.min(qx, 23), 26], [Math.min(qx, 23), L.filaY], [qx, L.filaY]] : [[qx, L.filaY]]);
      c.olha = L.olhaC;
    });
  }
  function sai(c, msg) {
    const i = fila.indexOf(c); if (i >= 0) { fila.splice(i, 1); reposFila(); }
    if (c.cesta.length && !c.pagou) { for (const id of c.cesta) S.prat[id] = Math.min(PRAT, S.prat[id] + 1); }
    c.estado = 'saindo';
    if (msg) diz(c, msg, 3.5);
    if (caixaDe === c) fechaCaixa();
    const pts = c.y < 2 ? saiAnexo(c) : [];
    if (!L.atras && c.y > 28) pts.push([37, c.y], [37, 22]);
    pts.push([L.porta[0] - 3, L.porta[1]], [L.calcada + 1, L.porta[1]], [L.calcada + 1, c.saida]);
    c.path = pts;
  }

  // ===== o caixa: cobrar, troco, fiado, desconto =====
  let caixaDe = null;
  const cxEl = $('#caixa');
  // tela sem rolagem: o caixa encolhe para caber na coluna e deixa pelo menos o título das prateleiras à vista
  let cxPend = 0;
  function encaixaCx() {
    cxPend = 0; const jg = cxEl.parentElement; if (!jg || cxEl.hidden || innerWidth < 900) { cxEl.style.zoom = ''; return; }
    const z0 = cxEl.style.zoom; cxEl.style.zoom = ''; const h = cxEl.offsetHeight, alt = jg.clientHeight - 16 - 64;
    const z = h > alt && alt > 200 ? Math.max(0.72, alt / h).toFixed(3) : '';
    cxEl.style.zoom = z; if (z0 !== z) document.body.classList.toggle('cx-justo', !!z);
  }
  new MutationObserver(() => { if (!cxPend) cxPend = requestAnimationFrame(encaixaCx); }).observe(cxEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  new ResizeObserver(() => { if (!cxPend) cxPend = requestAnimationFrame(encaixaCx); }).observe(cxEl);
  // prateleiras: em vez de rolar para baixo, viram colunas que rolam para o lado, com tantas linhas quanto cabem
  let bsPend = 0;
  function encaixaBase() {
    bsPend = 0; const b = $('.base'), g = b && b.querySelector('.fx-grade'); if (!g) return;
    if (innerWidth < 900) { g.style.removeProperty('--fl'); g.classList.remove('lado'); return; }
    const c = g.querySelector('.prod'); if (!c) return;
    // pouca altura: as encomendas também viram uma linha que rola para o lado
    b.classList.remove('apertado');
    const livre = () => b.clientHeight - (g.getBoundingClientRect().top - b.getBoundingClientRect().top) - 12;
    if (livre() < c.offsetHeight) b.classList.add('apertado');
    const resto = b.clientHeight - (g.getBoundingClientRect().top - b.getBoundingClientRect().top) - 12 - (b.querySelector('#bVolta:not([hidden])')?.offsetHeight || 0);
    const n = Math.max(1, Math.min(Math.ceil(g.children.length / 2), Math.floor((resto + 6) / (c.offsetHeight + 6))));   // sempre duas colunas cheias antes de empilhar
    if (+g.style.getPropertyValue('--fl') !== n) g.style.setProperty('--fl', n);
    g.classList.add('lado'); temMais(g);
    if (!g._mais) { g._mais = true; g.addEventListener('scroll', () => temMais(g), { passive: true }); }
  }
  // linha que rola para o lado mostra um esmaecido na borda enquanto ainda tem coisa escondida
  function temMais(l) { l.classList.toggle('mais', l.scrollLeft + l.clientWidth < l.scrollWidth - 4); }
  const pedeBase = () => { if (!bsPend) bsPend = requestAnimationFrame(encaixaBase); };
  new ResizeObserver(pedeBase).observe($('.base'));
  new MutationObserver(pedeBase).observe($('.base'), { childList: true, subtree: true });
  addEventListener('resize', () => encaixaCx());
  const NOTAS = [2, 5, 10, 20, 50];
  function abreCaixa(c) {
    caixaDe = c; c.estado = 'pagando'; c.dir = L.olhaC;
    c.total = c.cesta.reduce((a, id) => a + precoEf(id), 0);
    c.etapa = c.tipo === 'pirangueiro' && c.total > 4 && S.dia > 1 ? 'desconto' : c.querFiado ? 'fiado' : 'paga';
    if (c.etapa === 'fiado') diz(c, c.fixo === 'biu' ? 'Bota no caderno que sexta eu acerto.' : 'Dá pra pendurar?', 3);
    if (c.etapa === 'desconto') diz(c, 'Faz por ' + (c.total - 2) + '? Sou freguês antigo!', 3);
    prepPaga(c);
    // tutorial na hora: o primeiro freguês, a primeira pechincha, o primeiro fiado
    if (c.etapa === 'paga' && c.nota !== c.total) ensina('troco', () => cq('.gav-cx'), 'Freguês no caixa!', `O visor mostra o TOTAL e quanto ele PAGOU. ${CEL.on() ? 'Toque' : 'Clique'} nas moedas e notas até completar o troco e depois em Entregar.`);
    else if (c.etapa === 'paga') ensina('receber', () => cq('[data-cx=ok]'), 'Freguês no caixa!', `Pagou certinho, não tem troco. ${CEL.on() ? 'Toque' : 'Clique'} em Receber.`);
    else if (c.etapa === 'desconto') ensina('pech', () => cq('.teclas'), 'Pechincha!', 'O freguês quer desconto. Fazer agrada e ele volta; recusar garante o seu lucro. Você escolhe.');
    else if (c.etapa === 'fiado') ensina('fiado', () => cq('.teclas'), 'Fiado', 'Pendurar anota no Caderninho, e você cobra depois, de noite. Se não pendurar, ele paga agora.', 'Mainha');
    if (c.etapa === 'paga' && c.facilita) diz(c, `Toma ${c.nota} que facilita!`, 3);
    else if (c.etapa === 'paga' && Math.random() < 0.15) dizAmb(c, fala('caixa'), 2.6);
    desenhaCaixa();
  }
  // troco: soma (bala vale 1), menor número de peças, combo do dia
  const valT = v => v === 'b' ? 1 : v;
  const somaT = t => t.reduce((a, v) => a + valT(v), 0);
  function minPecas(n) { let k = 0; for (const v of [20, 10, 5, 2, 1]) { k += Math.floor(n / v); n %= v; } return k; }
  function prepPaga(c) {
    c.troco = []; c.desfez = false; c.facilita = false;
    // jeitos de pagar: cartão (com maquininha), trocado (sem troco) ou nota (troco)
    const pCartao = Math.max(cartaEf('exato', 0), S.up.maquininha ? 0.38 : 0);
    if (pCartao && !c.semSinal && Math.random() < pCartao) { c.nota = c.total; c.pagaCom = [c.total]; c.cartao = true; return; }
    if (Math.random() < (S.up.maquininha ? 0.3 : 0.33)) { c.nota = c.total; c.pagaCom = [c.total]; return; }
    const base = NOTAS.find(n => n >= c.total + (Math.random() < 0.5 ? 1 : 0)) || 100, r = c.total % 5;
    // "toma 12 que facilita": nota + o trocado que faz o troco sair redondo
    if (S.dia >= 1 && r && c.total > 3 && base > c.total && Math.random() < 0.28) {
      c.pagaCom = [base].concat({ 1: [1], 2: [2], 3: [2, 1], 4: [2, 2] }[r]); c.nota = base + r; c.facilita = true; return;
    }
    c.nota = base; c.pagaCom = [base];
  }
  // a registradora: esqueleto fixo, partes atualizadas (para a gaveta e o letreiro correrem sem reiniciar)
  const TICK_LIVRE = ['CAIXA LIVRE', 'VOLTE SEMPRE', 'NÃO ACEITAMOS CHEQUE', 'FIADO SÓ AMANHÃ', 'DEUS É FIEL', 'TEM DINDIN? SÓ COM FREEZER', 'TROCO EM BALA SÓ SE O FREGUÊS QUISER'];
  const PECA = { 1: 'moeda', 2: 'n2', 5: 'n5', 10: 'n10', 20: 'n20', 50: 'n50', 100: 'n100', b: 'bala' };
  const peca = (v, attr) => v === 'b' ? `<button type="button" class="pc bala" ${attr}><b>bala</b><small>vale 1</small></button>`
    : `<button type="button" class="pc ${PECA[v] || 'trocado'}" ${attr}><b class="num">${v}</b><small>${v > 1 ? 'contos' : 'conto'}</small></button>`;
  cxEl.innerHTML = `<div class="maq">
    <div class="marca"><b>ARRETADA 2000</b><small>registradora · feita em Caruaru</small></div>
    <span class="bilhete" aria-hidden="true">FIADO<br>SÓ AMANHÃ!</span>
    <div class="visor" aria-live="polite"><div class="vls"></div><div class="tick"><span></span></div></div>
    <div class="seq" hidden></div>
    <div class="freg"></div>
    <ul class="cupom"></ul>
    <div class="bandeja" hidden></div>
    <div class="teclas"></div>
    <div class="gaveta"><div class="gav-in"><p class="gav-t">Gaveta: clique para pôr o troco no balcão</p><div class="gav-cx"></div></div><div class="gav-frente"><i></i></div></div>
  </div>`;
  const cq = s => cxEl.querySelector(s);
  let tickAtual = '';
  function ticker(txt) {
    if (txt === tickAtual) return; tickAtual = txt;
    const s = cq('.tick span'); s.textContent = txt; s.style.animation = 'none'; void s.offsetWidth; s.style.animation = '';
  }
  const linhaV = (rot, val, cls) => `<div class="vl ${cls || ''}"><span>${rot}</span><b class="num"><i aria-hidden="true">888</i>${val}</b></div>`;
  function humor(c) {
    const f = clamp(c.pac / c.pacMax, 0, 1);
    return f > 0.66 ? ['de boa', 'h-bom'] : f > 0.33 ? ['olhando o relógio', 'h-meio'] : ['bufando', 'h-ruim'];
  }
  // ===== celular: a folha de baixo do expediente, com duas abas (Caixa · Prateleiras) =====
  // sem freguês ela fica em espiada; quando alguém vem pagar, volta sozinha para o Caixa. O palco termina onde a folha começa (--folha)
  // v83 (Gustavo 11/12): o palco ocupa a tela toda; a folha só abre com freguês no caixa ou quando você toca num dos dois botões quadrados
  let celAba = null, celPend = 0, celUlt;
  const celAbas = (() => {
    const n = el('nav', 'cel-abas'); n.setAttribute('aria-label', 'Caixa e prateleiras'); n.hidden = true;
    n.innerHTML = `<button type="button" data-ca="caixa" aria-label="Caixa" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/></svg><small>Caixa</small><b class="dot num" hidden></b></button>`
      + `<button type="button" data-ca="prat" aria-label="Prateleiras" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/><rect x="5" y="7" width="4" height="5" rx="1"/><rect x="11" y="8" width="3.5" height="4" rx="1"/><rect x="7" y="14" width="4" height="5" rx="1"/><rect x="14" y="14.5" width="4" height="4.5" rx="1"/></svg><small>Prateleiras</small><b class="dot num" hidden></b></button>`;
    document.body.append(n);
    n.onclick = ev => { const b = ev.target.closest('[data-ca]'); if (!b) return;
      // (Gustavo 11/12) o caixa só abre com freguês; sem ninguém, só um aviso curto
      if (b.dataset.ca === 'caixa' && !caixaDe && celAba !== 'caixa') return celToast('Ninguém no caixa agora');
      celAba = celAba === b.dataset.ca ? null : b.dataset.ca; celFolha(); };
    return n;
  })();
  // arrastar a folha para baixo (pela borda de cima) recolhe; tocar na alcinha também
  // (Gustavo 11/12) a folha acompanha o dedo: pegar pela alcinha/borda de cima e puxar para baixo recolhe; soltar antes volta
  const celArrasta = alvo => CEL.alca(alvo, {
    sobe: () => { if (CEL.on() && celAba) { document.documentElement.classList.add('cel-alta'); pedeFolha(); } },
    desce: () => { if (!CEL.on() || !celAba) return false; const R = document.documentElement; if (R.classList.contains('cel-alta')) { R.classList.remove('cel-alta'); pedeFolha(); return false; } celAba = null; celFolha(); return true; },
    toque: () => { if (CEL.on() && celAba) { celAba = null; celFolha(); } }
  });
  const acabando = () => S ? naLoja().filter(k => (S.prat[k] || 0) <= 1).length : 0;
  // toast elegante no topo (celular): some sozinho; tocar faz a ação
  let celToastT = 0, celAcabUlt = 0;
  function celToast(txt, acao) {
    let t = $('.cel-toast'); if (!t) { t = el('button', 'cel-toast'); t.type = 'button'; document.body.append(t); }
    t.textContent = ''; t.append(el('span', null, txt)); if (acao) t.append(el('b', null, 'Repor ›'));
    t.onclick = () => { t.classList.remove('on'); if (acao) acao(); };
    t.classList.toggle('acao', !!acao); t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    clearTimeout(celToastT); celToastT = setTimeout(() => t.classList.remove('on'), acao ? 4500 : 2200);
  }
  function celFolha() {
    celPend = 0; const R = document.documentElement;
    if (!CEL.on()) { R.style.removeProperty('--folha'); celAbas.hidden = true; R.classList.remove('cel-exp', 'cel-prat', 'cel-cx'); return; }
    const exp = fase === 'expediente';
    R.classList.toggle('cel-exp', exp); celAbas.hidden = !exp;
    if (!exp) { R.style.setProperty('--folha', '0px'); R.classList.remove('cel-prat', 'cel-cx'); return; }
    // freguês chegou no caixa = a gaveta do caixa abre sozinha; foi embora = ela recolhe
    if (caixaDe !== celUlt) { if (caixaDe) { celAba = 'caixa'; if (aberto) { aberto = null; ultimaFaixa = ''; desenhaFaixa(); } } else if (celAba === 'caixa') celAba = null; }
    celUlt = caixaDe;
    if (celAba === 'caixa' && !caixaDe) celAba = null;
    { const ks = S ? naLoja().filter(k => (S.prat[k] || 0) <= 1) : [];
      if (ks.length > celAcabUlt && celAba !== 'prat' && !ensina('repor', () => $('[data-ca=prat]'), 'Acabando na prateleira', `${PROD[ks[ks.length - 1]].nome} está no fim. Toque em Prateleiras para ver o que falta.`, 'Mainha')) celToast(`${PROD[ks[ks.length - 1]].nome} acabando`, () => { celAba = 'prat'; celFolha(); });
      if (celAba === 'prat' && ks.length && S.estoque[ks[ks.length - 1]]) { const kk = ks[ks.length - 1]; ensina('repor2', () => $(`.base .prod[data-id="${kk}"]`), 'Buscar no depósito', `Toque no produto: você vai no depósito e enche a prateleira. Só não demore, que o caixa fica sozinho.`, 'Mainha'); }
      celAcabUlt = ks.length; }
    if (!celAba) R.classList.remove('cel-alta');
    R.classList.toggle('cel-prat', celAba === 'prat'); R.classList.toggle('cel-cxab', celAba === 'caixa'); R.classList.toggle('cel-fecha', !celAba); R.classList.toggle('cel-cx', !!caixaDe);
    celAbas.querySelectorAll('[data-ca]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ca === celAba));
    const n = acabando(), [dc, dp] = celAbas.querySelectorAll('.dot');
    dc.hidden = !(caixaDe && celAba !== 'caixa'); dc.textContent = '1';
    dp.hidden = !(n && celAba !== 'prat'); dp.textContent = n;
    // ficha de um produto aberta: ela toma o lugar da folha (uma coisa por vez)
    const fichaOn = !!aberto && !pop.hidden; R.classList.toggle('cel-pop', fichaOn);
    const sh = fichaOn ? pop : celAba === 'prat' ? $('.base') : celAba === 'caixa' ? cxEl : null, h = sh ? sh.offsetHeight + (fichaOn ? 12 : 0) : 0;
    R.style.setProperty('--folha', h + 'px');
  }
  const pedeFolha = () => { if (!celPend) celPend = requestAnimationFrame(celFolha); };
  new ResizeObserver(pedeFolha).observe(cxEl); new ResizeObserver(pedeFolha).observe($('.base'));
  celArrasta(cxEl); celArrasta($('.base'));
  CEL.muda(pedeFolha);
  // cruzou os 600 px (girou o tablet, redimensionou a janela): redesenha a tela de agora no outro jeito
  CEL.muda(() => {
    CEL.fechaJanela();
    if (escolhaEl && !escolhaEl.hidden) return telaCria();
    if (!S) return;
    if (fase === 'noite' && !painel.hidden) desenhaNoite();
    else if (fase === 'preparo' && !painel.hidden) { if (painel.querySelector('.dp')) desenhaPreparo(); else telaCartas(); }
    dimensiona(); ajustaQuadro(); hud();
  });
  cxEl.addEventListener('click', ev => { if (ev.target.closest('[data-ca-prat]')) { celAba = 'prat'; celFolha(); } });
  function desenhaCaixa() {
    pedeFolha();
    const c = caixaDe, fora = J.local !== 'caixa';
    cxEl.hidden = fase !== 'expediente'; if (cxEl.hidden) return;
    const gav = cq('.gaveta'), band = cq('.bandeja'), cup = cq('.cupom'), tec = cq('.teclas'), fr = cq('.freg'), vls = cq('.vls');
    cxEl.classList.toggle('livre', !c); cxEl.classList.toggle('fora', fora);
    if (!c) {
      const nf = fila ? fila.length : 0;
      vls.innerHTML = linhaV('FILA', nf) + linhaV('HOJE', Math.round(S ? S.st.receita : 0)) + linhaV('HORA', hora(S ? S.min : 360), 'hr');
      ticker(fora ? 'CADÊ A PESSOA DO CAIXA?' : TICK_LIVRE.join('  ·  '));
      fr.innerHTML = `<span class="vazio">${fora && funcCaixa() ? `${esc(funcCaixa().nome)} está no caixa. Cuide do salão à vontade e volte quando quiser.` : fora ? (J.leva === 'sacola' || (J.tarefa && /sacola|entrega/.test(J.tarefa.etapa)) ? 'Você está com a sacola do iVexadin. Ninguém no caixa.' : J.tarefa && J.tarefa.livre ? 'Você está andando pela loja. Volte para trás do balcão para cobrar.' : 'Você saiu para repor. Ninguém no caixa.') : 'Ninguém no caixa agora. Aproveite para repor a prateleira.'}</span>`;
      cup.innerHTML = ''; cup.hidden = true; band.hidden = true; tec.innerHTML = ''; gav.classList.remove('aberta', 'pronto');
      if (CEL.on()) { const n = acabando(); fr.insertAdjacentHTML('beforeend', `<span class="cel-esp"><span>${n ? `${n} ${n === 1 ? 'prateleira acabando' : 'prateleiras acabando'}` : 'prateleiras em dia'}</span><button type="button" class="bt-sec" data-ca-prat="1">${n ? 'Repor' : 'Ver'}</button></span>`); }
      return;
    }
    const dado = somaT(c.troco), deve = c.nota - c.total, temTroco = c.etapa === 'paga' && c.nota !== c.total;
    const calcula = S.up.registradora || OPC.visor;
    const [hum, hc] = humor(c);
    fr.innerHTML = `<b class="quem">${esc(c.nome || nomeTipo(c))}</b><span class="hum ${hc}">${hum}</span>
      ${c.etapa === 'paga' ? `<span class="mao">entrega ${(c.pagaCom || [c.nota]).map(v => peca(v, 'tabindex="-1" aria-label="' + v + ' contos"')).join('')}</span>` : ''}
      <i class="pac"><i style="width:${clamp(c.pac / c.pacMax, 0, 1) * 100}%"></i></i>`;
    cup.hidden = false;
    cup.innerHTML = c.cesta.map(id => `<li><span>${PROD[id].nome}</span><b class="num">${precoEf(id)}</b></li>`).join('') +
      `<li class="tot"><span>TOTAL</span><b class="num">${c.total}</b></li>`;
    let linhas = linhaV('TOTAL', c.total);
    if (c.etapa === 'desconto') { linhas += linhaV('PEDE', c.total - 2, 'alerta'); ticker('PECHINCHA DETECTADA · FAZ POR ' + (c.total - 2) + '?'); }
    else if (c.etapa === 'fiado') { linhas += linhaV('QUER', 'FIADO', 'alerta txt'); ticker('ATENÇÃO: PEDIDO DE CADERNINHO'); }
    else if (!temTroco && c.cartao) { linhas += linhaV('CARTÃO', c.nota) + linhaV('TROCO', 0); ticker('NO CARTÃO · APROXIMA E PRONTO'); }
    else if (!temTroco) { linhas += linhaV('PAGOU', c.nota) + linhaV('TROCO', 0); ticker('PAGOU TROCADINHO · QUE BENÇÃO'); }
    else if (CEL.on()) {
      // celular (Gustavo 11/12): três colunas só. TROCO já diz quanto devolver (com o visor consertado); as notas escolhidas aparecem no balcão
      const est = dado > deve ? 'ruim' : dado === deve ? 'ok' : '';
      linhas += linhaV('PAGOU', c.nota) + (calcula ? linhaV(dado > deve ? 'PASSOU' : 'TROCO', dado > deve ? dado - deve : deve, est) : linhaV('TROCO', '??', 'quebrado'));
      ticker(calcula ? 'TROCO A DAR: ' + deve + ' CONTOS' : 'VISOR DE TROCO QUEBRADO DESDE 2019 · CALCULE AÍ');
    }
    else {
      linhas += linhaV('PAGOU', c.nota) + linhaV('TROCO', dado, dado > deve ? 'ruim' : dado === deve ? 'ok' : '');
      // com o visor consertado (registradora ou tino Conta de cabeça) a última linha faz a conta por você; quebrado, ela fica apagada
      linhas += calcula ? linhaV(dado < deve ? 'FALTA DAR' : dado === deve ? 'TROCO CERTO' : 'PASSOU', Math.abs(deve - dado), 'falta' + (dado === deve ? ' ok' : dado > deve ? ' ruim' : '')) : linhaV('FALTA', '??', 'quebrado');
      ticker(c.facilita ? 'PAGOU ' + c.nota + ' PRA FACILITAR · TROCO REDONDO' : calcula ? 'TROCO A DAR: ' + deve + ' CONTOS' : 'VISOR DE TROCO QUEBRADO DESDE 2019 · CALCULE AÍ');
    }
    if (fora) ticker('VOLTA PRO CAIXA! TEM GENTE ESPERANDO');
    vls.innerHTML = linhas;
    const sq = cq('.seq'), nC = S.combo || 0;
    sq.hidden = CEL.on() || !(temTroco && (nC >= 2 || S.dia <= 3));   // celular: explicado no tutorial
    if (!sq.hidden) sq.innerHTML = nC >= 2 ? `<b class="num">${nC}×</b><span><b>troco certo seguido!</b><small>${nC % 3 === 2 ? 'Mais um e o freguês deixa gorjeta.' : 'A cada 3 seguidos, o freguês deixa gorjeta.'}</small></span>` : `<span><small>Acerte <b>3 trocos seguidos</b> e o freguês deixa gorjeta.</small></span>`;
    band.hidden = !temTroco || (CEL.on() && !c.troco.length);   // celular: a faixa só aparece quando já tem troco no balcão
    if (temTroco) band.innerHTML = `<span>No balcão:</span>${c.troco.length ? c.troco.map((v, i) => peca(v, `data-rm="${i}" aria-label="Tirar ${v}"`)).join('') : '<em>nada ainda</em>'}`;
    gav.classList.toggle('aberta', temTroco && !fora);
    const moedas = (S.gaveta1 || 0) - c.troco.filter(v => v === 1).length;
    cq('.gav-cx').innerHTML = [1, 2, 5, 10, 20].map(v => v === 1 && moedas <= 0
      ? `<div class="slot sem">${peca('b', 'data-tr="b" aria-label="Acabou moeda: dar uma bala no lugar de 1"')}<small class="qt">sem moeda</small></div>`
      : `<div class="slot">${peca(v, `data-tr="${v}" aria-label="Pôr ${v} no troco"`)}${v === 1 ? `<small class="qt">×${moedas}</small>` : ''}</div>`).join('');
    cq('.gaveta').classList.toggle('pronto', temTroco && dado === deve);
    if (temTroco && dado === deve && c.troco.length && !fora) ensina('entrega', () => cq('[data-cx=ok]'), 'Troco certo!', `Agora ${CEL.on() ? 'toque' : 'clique'} em Entregar.`);
    const K = (a, txt, cls) => `<button type="button" class="tk ${cls || ''}" data-cx="${a}">${txt}</button>`;
    tec.innerHTML = fora ? `<p class="aviso">Você saiu do caixa. Clique em <b>Voltar ao caixa</b>.</p>`
      : c.etapa === 'desconto' ? K('desc-sim', 'FAÇO', 'am') + K('desc-nao', 'NÃO DÁ', 'vm')
      : c.etapa === 'fiado' ? K('fiado-sim', 'PENDURA<small>no caderno</small>', 'am') + K('fiado-nao', 'SÓ AMANHÃ<small>paga agora</small>', 'vm')
      : !temTroco ? K('ok', c.cartao ? 'PASSAR O CARTÃO<small>aproxima e pronto</small>' : 'RECEBER', 'vd lg')
      : K('limpa', 'DESFAZER', 'cz') + K('ok', 'ENTREGAR<small>troco</small>', 'vd');
    if (OPC.auto && temTroco && !fora && !c.autoFeito && !c.troco.length) {
      c.autoFeito = true;
      setTimeout(() => { if (caixaDe !== c || J.local !== 'caixa' || c.troco.length) return; c.troco = trocoAuto(deve); SOM.fx('nota'); desenhaCaixa(); }, 350);
    }
  }
  function trocoAuto(n) {
    const t = []; let moedas = S.gaveta1 || 0;
    for (const v of [20, 10, 5, 2, 1]) while (n >= v) { if (v === 1) { t.push(moedas > 0 ? 1 : 'b'); moedas--; } else t.push(v); n -= v; }
    return t;
  }
  function fechaCaixa() { caixaDe = null; if (S) desenhaCaixa(); if (S && fase === 'expediente' && S.st.atendidos >= 2) ensina('vel', () => $(CEL.on() ? '#bVelC' : '.g-tempo-bt'), 'O relógio', `O dia vai das 6h às 20h. ${CEL.on() ? 'Toque' : 'Clique'} aqui para acelerar ou pausar.`); }
  cxEl.addEventListener('click', ev => {
    const b = ev.target.closest('button'), c = caixaDe; if (!b || !c || J.local !== 'caixa') return;
    if (b.dataset.tr) { const v = b.dataset.tr === 'b' ? 'b' : +b.dataset.tr, de = centro(b); c.troco.push(v); SOM.fx(v === 'b' || v === 1 ? 'moeda' : 'nota'); desenhaCaixa(); const alvo = cq('.bandeja .pc:last-of-type'); if (alvo) { alvo.style.visibility = 'hidden'; voa(de, centro(alvo), b.outerHTML, 0, 'pc-voo'); setTimeout(() => { alvo.style.visibility = ''; bate(alvo, 'chega'); }, reduz ? 0 : 560); } return; }
    if (b.dataset.rm) { c.troco.splice(+b.dataset.rm, 1); c.desfez = true; return desenhaCaixa(); }
    const a = b.dataset.cx;
    if (a === 'limpa') { if (c.troco.length) c.desfez = true; c.troco = []; return desenhaCaixa(); }
    if (a === 'desc-sim') { c.total -= 2; mudaFama(1); diz(c, 'Isso! Você é dos meus.', 2.5); c.etapa = c.querFiado ? 'fiado' : 'paga'; prepPaga(c); return desenhaCaixa(); }
    if (a === 'desc-nao') { if (Math.random() < 0.5) { diz(c, 'Tá bom, pago assim mesmo.', 2.5); c.etapa = c.querFiado ? 'fiado' : 'paga'; return desenhaCaixa(); } S.st.caro++; return sai(c, 'Então não levo!'); }
    if (a === 'fiado-sim') { c.fiado = true; mudaFama(1.5); dica('fiado'); return conclui(c, 'Deus lhe pague!'); }
    if (a === 'fiado-nao') { mudaFama(-1); diz(c, 'Tá certo, pago agora.', 2.5); c.etapa = 'paga'; return desenhaCaixa(); }
    if (a === 'ok') {
      if (c.cartao && Math.random() < 0.1) { c.cartao = false; c.semSinal = true; SOM.fx('erro'); diz(c, pick(['Vixe, tá sem sinal! Vou pagar em dinheiro.', 'Recusou? Oxe. Toma em espécie.', 'Essa maquininha é de lua. Pago em nota.']), 3); prepPaga(c); return desenhaCaixa(); }
      const dado = somaT(c.troco), deve = c.nota - c.total;
      if (c.nota !== c.total && dado < deve) { SOM.fx('erro'); bate(cq('.visor'), 'erro'); diz(c, 'Ei, faltou troco! Era ' + deve + '.', 3); mudaFama(-2); S.st.trocoErrado++; S.combo = 0; c.troco = []; c.desfez = true; return desenhaCaixa(); }
      let fim = pick(['Obrigado, viu!', 'Valeu!', 'Deus lhe pague!', 'Até amanhã!', 'Fica com Deus!']);
      if (deve === 0) S.gaveta1 = Math.min(20, (S.gaveta1 || 0) + (Math.random() < 0.5 ? 2 : 1));   // pagou trocadinho: moeda volta pra gaveta
      else {
        S.gaveta1 = Math.max(0, (S.gaveta1 || 0) - c.troco.filter(v => v === 1).length);
        if (dado > deve) { S.caixa -= dado - deve; S.st.trocoErrado++; S.combo = 0; if (c.fixo && Math.random() < 0.6) { diz(c, 'Ô, me deu troco a mais! Toma.', 3); S.caixa += dado - deve; mudaFama(1); } }
        else {
          S.st.trocoCerto = (S.st.trocoCerto || 0) + 1;
          if (!c.desfez) { S.st.primeira = (S.st.primeira || 0) + 1; S.combo = (S.combo || 0) + (c.tipo === 'avexado' ? 2 : 1); S.st.comboMax = Math.max(S.st.comboMax || 0, S.combo); }
          const balas = c.troco.filter(v => v === 'b').length;
          if (balas) { if (Math.random() < 0.6) fim = pick(['Bala serve! Gosto da de menta.', 'Bala? Vale, vale.', 'Oxe, bala de troco. Tá bom.']); else { fim = 'Bala não é dinheiro, não, visse?'; mudaFama(-1); } }
          if (c.troco.length === minPecas(deve)) { mudaFama(1); S.st.elegante = (S.st.elegante || 0) + 1; setTimeout(() => flutua(c, 'troco elegante', 'bom'), 350); }
          if (!c.desfez && S.combo >= 3 && S.combo % 3 < (c.tipo === 'avexado' ? 2 : 1)) {
            const g = 1 + Math.floor(S.combo / 9); S.caixa += g; S.st.receita += g; S.st.gorjeta = (S.st.gorjeta || 0) + g;
            setTimeout(() => flutua(c, S.combo + '× troco certo! Gorjeta +' + g, 'bom'), 700); SOM.fx('compra'); bate($('#palco'), 'treme');
          } else if (!c.desfez && S.combo >= 2) setTimeout(() => flutua(c, S.combo + '× troco certo', 'bom'), 700);
        }
      }
      return conclui(c, fim);
    }
  });
  function conclui(c, msg) {
    desarruma(c);
    const quem = c.nome || ('Freguês da ' + pick(['esquina', 'rua de trás', 'casa azul', 'vila', 'padaria', 'pracinha']));
    if (c.fiado) {
      const e = S.caderno.find(d => d.nome === quem);
      if (e) e.valor += c.total; else S.caderno.push({ nome: quem, valor: c.total, conf: c.conf + (tem('folheto') ? 0.2 : 0) + contra('conf', 0), dias: 0, spec: c.spec });
      S.st.pendurado += c.total; flutua(c, 'No caderno: ' + c.total, 'neutro'); SOM.fx('fiado');
    } else {
      S.caixa += c.total; S.st.receita += c.total; if (c.cartao) S.st.cartao = (S.st.cartao || 0) + c.total; flutua(c, '+' + c.total + ' contos', 'bom'); SOM.fx('venda');
      chuvaMoedas(c, 2 + Math.floor(c.total / 5)); bate(cq('.gaveta'), 'bate');
      if (S.combo >= 3 || c.total >= 25) confete(c, S.combo >= 6 ? 22 : 14);
      S.recHora[clamp(Math.floor(S.min / 60) - 6, 0, 13)] += c.total;
    }
    for (const id of c.cesta) { S.st.vendas[id] = (S.st.vendas[id] || 0) + 1; S.st.lucro[id] = (S.st.lucro[id] || 0) + precoEf(id) - custo(id); }
    if (c.fixo) ficha(c.nome).gastou += c.total;
    c.pagou = true; S.st.atendidos++;
    mudaFama(c.tipo === 'avexado' ? 2 : 1);
    const ra = c.raro && RAROS.find(r => r.id === c.raro);
    if (ra) {
      META.vida.raros++;
      let ag = ra.agrado === 'dobro' ? c.total : ra.agrado || 0;
      if (ag && paginaCheia('raros')) ag = Math.round(ag * 1.5);
      if (ag) { S.caixa += ag; S.st.receita += ag; S.st.gorjeta = (S.st.gorjeta || 0) + ag; setTimeout(() => flutua(c, '+' + ag + ' de agrado', 'bom'), 500); }
      if (ra.fama) mudaFama(ra.fama);
      if (ra.calma) { S.calmaAte = S.min + 60; recado(ra.nome, 'Puxou a sanfona: a fila fica calminha por uma hora.'); }
      confete(c, 26); msg = ra.bye;
    }
    carimba(c.raro || c.fixo || (c.tipo === 'fixo' ? null : c.tipo), c);
    if (c.tipo === 'fofoqueira') { const f = pick(FOFOCAS); f.ef(S); msg = f.t; recado((c.nome || 'Fofoqueira') + ' contou', f.t); }
    fechaCaixa(); sai(c, null); diz(c, msg, c.tipo === 'fofoqueira' ? 7 : 3); confereMetas(false);
  }

  function carimba(id, c) {
    if (!id || temFig(id)) return;
    const f = ALBUM.flatMap(a => a.figs.map(x => [a, x])).find(([, x]) => x[0] === id); if (!f) return;
    META.album[id] = { dia: S.dia, quando: Date.now() }; gravaMeta();
    setTimeout(() => { flutua(c, 'Figurinha nova!', 'bom'); SOM.fx('compra'); }, 900);
    S.figsHoje = (S.figsHoje || []).concat(id);
    if (paginaCheia(f[0].id)) setTimeout(() => recado('Página completa!', `${f[0].nome}: ${f[0].bonus} Vale para as próximas partidas.`), 1600);
  }

  // ===== você: caixa ou reposição =====
  J.local = 'caixa';
  function repor(id) {
    if (fase !== 'expediente') return;
    if (!S.estoque[id]) { recado('Depósito', `Não tem ${PROD[id].nome.toLowerCase()} no depósito. Peça ao Seu Damião.`); return; }
    if (S.prat[id] >= PRAT) { recado('Prateleira', `${PROD[id].nome} já está cheia.`); return; }
    J.tarefa = { id, etapa: 'deposito' }; J.local = 'fora';
    J.path = rota([J.x, J.y], S.up.casa ? L.depositoA : L.deposito); J.leva = null;
    desenhaCaixa();
  }
  function voltaCaixa() { if (J.tarefa && J.tarefa.enc && J.tarefa.etapa === 'sacola' && S.encZ) { devolveSacola(S.encZ); S.encZ.sacola = 'nada'; desenhaEnc(true); } else if (J.tarefa && J.tarefa.etapa !== 'volta' && J.tarefa.etapa !== 'entrega' && S.ped && S.ped.sacola === 'montando') { devolveSacola(S.ped); S.ped.sacola = 'nada'; } J.tarefa = { etapa: 'volta' }; J.path = (J.x > 41 ? [[L.porta[0] - 3, L.porta[1]]] : []).concat(rota(J.x > 41 ? [L.porta[0] - 3, L.porta[1]] : [J.x, J.y], L.caixa)); J.leva = null; }
  function passoJogador(dt) {
    const v = 15 * (tem('mao') ? 1.2 : 1) * contra('anda', 1) * cartaEf('ligeiro', 1);
    if (J.espera > 0) { J.espera -= dt; J.andando = false; return; }
    const t = J.tarefa;
    if (!t) { if (J.local === 'caixa') J.dir = L.olhaJ; return; }
    if (passoLivre(t, dt, v)) return;
    if (!anda(J, dt, v)) return;
    if (passoSalao(t)) return;
    if (t.etapa === 'deposito') {
      const q = Math.min(S.estoque[t.id], PRAT - S.prat[t.id]);
      S.estoque[t.id] -= q; t.qtd = q; J.leva = t.id; J.espera = 0.7; t.etapa = 'prateleira';
      const [px, py] = posProd(t.id); J.path = rota([J.x, J.y], [px + (px < 12 ? 2 : 0), py + (px < 12 ? 0 : 1)]);
    } else if (t.etapa === 'prateleira') {
      S.prat[t.id] += t.qtd; J.leva = null; J.espera = 0.8; J.dir = '-x'; SOM.fx('repor');
      const fb = faixa.querySelector(`.prod[data-id="${t.id}"]`); if (fb) bate(fb, 'enche');
      flutua(J, '+' + t.qtd + ' ' + PROD[t.id].nome.toLowerCase(), 'bom');
      voltaCaixa();
    } else if (t.etapa === 'sacola') {
      const p = t.enc ? S.encZ : S.ped, id = t.ids[t.k];
      if (!p || p.estado !== 'aceito') { voltaCaixa(); return; }
      const q = p.itens.find(i => i[0] === id)[1], n = Math.min(q, (S.prat[id] || 0) + (S.estoque[id] || 0)), dp = Math.min(S.prat[id] || 0, n);
      S.prat[id] -= dp; S.estoque[id] -= n - dp; p.pegos[id] = n; J.espera = 0.5; J.dir = '-x';
      if (n) flutua(J, n + ' ' + PROD[id].nome.toLowerCase() + ' na sacola', 'bom'); else { flutua(J, 'acabou ' + PROD[id].nome.toLowerCase(), 'mau'); S.faltou[id] = (S.faltou[id] || 0) + q; }
      SOM.fx('repor'); t.k++; if (t.enc) desenhaEnc(true);
      if (t.k < t.ids.length) J.path = rota([J.x, J.y], pertoProd(t.ids[t.k]));
      else { t.etapa = 'sacolaVolta'; J.path = rota([J.x, J.y], L.caixa); }
      desenhaCel();
    } else if (t.etapa === 'sacolaVolta') {
      if (t.enc) { if (S.encZ && S.encZ.estado === 'aceito') { S.encZ.sacola = 'pronta'; flutua(J, 'sacola da Zefa pronta', 'bom'); } }
      else if (S.ped && S.ped.estado === 'aceito') S.ped.sacola = 'pronta';
      J.tarefa = null; J.leva = null; J.local = 'caixa'; J.dir = L.olhaJ; desenhaCaixa(); desenhaFaixa(); desenhaCel();
    } else if (t.etapa === 'entrega') {
      J.dir = '+x'; J.espera = 0.6; J.leva = null;
      if (S.ped && S.ped.estado === 'aceito' && S.ped.ent && S.ped.ent.estado === 'esperando') entregaSacola();
      voltaCaixa(); desenhaCel();
    } else if (t.etapa === 'volta') {
      J.tarefa = null; J.local = 'caixa'; J.dir = L.olhaJ; desenhaCaixa();
    }
  }

  // ===== passantes e Seu Damião =====
  const DAMIAO = { pele: '#5a3a28', roupa: 'camisa', c1: '#f2c230', c2: '#2a5aa6', perna: 'bermuda', cp: '#2f2f33', cabelo: '#1f1a18', estilo: 'bone', chinelo: '#2f2f33', sig: 'damiao' };
  function passaAlguem() {
    const ida = Math.random() < 0.5, y0 = ida ? -6 : 58 + FY;
    const e = { id: ++seq, passante: true, spec: specAleatorio(), x: 50 + FX, y: y0, dir: ida ? '+y' : '-y', path: [[50 + FX, ida ? 58 + FY : -6]], cesta: [] };
    if (Math.random() < 0.2) e.falaEm = rnd(8, 44 + FY);
    passantes.push(e);
    if (Math.random() < 0.15) {   // às vezes vêm dois conversando
      const d = fala('dupla'), y1 = ida ? y0 - 2 : y0 + 2;
      const o = { id: ++seq, passante: true, spec: specAleatorio(), x: 51 + FX, y: y1, dir: e.dir, path: [[51 + FX, ida ? 56 + FY : -8]], cesta: [] };
      e.falaEm = rnd(10, 40); e.frase = d[0]; o.resposta = d[1]; e.par = o; passantes.push(o);
    }
  }
  function chamaDamiao() {
    const e = { id: ++seq, damiao: true, nome: 'Seu Damião', spec: DAMIAO, x: L.calcada + 1, y: -6, dir: '+y', estado: 'chegando', cesta: [], log: [] };
    e.path = [[L.calcada + 1, L.porta[1]], [L.porta[0] - 3, L.porta[1]], [20, 14]];
    passantes.push(e); diz(e, 'Ó a encomenda!', 3);
  }
  function tickPassantes(dt) {
    S.proxPassante = (S.proxPassante || 0) - dt;
    if (S.proxPassante <= 0 && S.min < 19.5 * 60) { passaAlguem(); S.proxPassante = rnd(4, 9) * (S.hoje.chove ? 2 : 1); }
    for (const e of passantes) {
      const fim = anda(e, dt, e.damiao ? 11 : e.app ? MOTOS[e.veiculo].vel : 8);
      if (e.app) tickEntregador(e, dt, fim);
      if (e.mo && fim) moChegou(e);
      if (e.encZ) { if (fim && !e.encFeito) { e.encFeito = true; e.fica = 4.5; resolveEnc(e); } else if (e.encFeito && !e.saiu && (e.fica -= dt) <= 0) { e.saiu = true; e.path = [[47 + FX, 20], [47 + FX, -8]]; } }
      if (e.falaEm != null && Math.abs(e.y - e.falaEm) < 1) { dizAmb(e, e.frase || fala('passa'), 2.6); e.falaEm = null; if (e.par) { const o = e.par; setTimeout(() => { if (passantes.includes(o) && !CEL.on()) diz(o, o.resposta, 2.8); }, 1700); } }
      if (e.damiao && fim && e.estado === 'chegando') {
        const enc = S.enc; if (enc) { S.estoque[enc.id] = Math.min(dep(), S.estoque[enc.id] + enc.qtd); recado('Seu Damião', `Deixou ${enc.qtd} de ${PROD[enc.id].nome.toLowerCase()} no depósito.`); S.enc = null; }
        diz(e, 'Deixei no depósito! Até mais.', 3); e.estado = 'saindo';
        e.path = [[L.porta[0] - 3, L.porta[1]], [L.calcada + 1, L.porta[1]], [L.calcada + 1, 58 + FY]];
      }
    }
    passantes = passantes.filter(e => { const fica = (e.path && e.path.length) || (e.damiao && e.estado === 'chegando') || (e.app && e.estado !== 'indo') || !!e.mo || (e.encZ && !e.saiu); if (!fica) limpa(e); return fica; });
  }

  // ===== app de entrega: iVexadin (pedido no celular, sacola, entregador na porta) =====
  const MOTOS = {
    bicicleta: { quem: [['Galeguinho da Magrela'], ['Nega do Pedal'], ['Biuzinho Ciclista']], vel: 9, demora: 45, pac: 38, como: 'de bicicleta', som: 'campainha',
      spec: { roupa: 'regata', estilo: 'bone' },
      chega: ['Vim pedalando lá da Epitácio, visse?', 'Ufa! A ladeira do Cabo Branco me mata.', 'Cheguei! Só não repara o suor.'],
      espera: ['A sacola tá pronta?', 'Ô de casa! Vim buscar!', 'Tô parado no sol, viu?'],
      vai: ['Bora que esfria!', 'Valeu! Pedal pra cima!'], desiste: 'Vou nessa, tenho outra corrida!' },
    jegue: { quem: [['Seu Tonho', 'Faísca'], ['Cícero', 'Mimosa'], ['Dona Bia', 'Trovão']], vel: 5, demora: 70, pac: 60, como: 'de jegue', som: 'zurro',
      spec: { roupa: 'camisa', estilo: 'chapeu' },
      chega: ['{b} não corre, mas nunca falha.', 'Cheguei! O bicho só parou duas vezes pra comer capim.', 'O GPS de {b} é na base da fé.'],
      espera: ['Ô {b}, deixa o canteiro em paz!', 'Pode vir sem pressa, {b} também não tem.', 'Ihhh, {b} empacou de vez.'],
      vai: ['Eita, bora {b}!', 'Deus lhe pague, viu?'], desiste: '{b} cansou de esperar. E eu também.' },
    moto: { quem: [['Kelvin Motoca'], ['Bigode do Grau'], ['Rayane Turbo']], vel: 15, demora: 25, pac: 26, como: 'de moto', som: 'buzina',
      spec: { roupa: 'camisa', estilo: 'capacete' },
      chega: ['Bora, bora, que tenho mais três!', 'Cheguei voando, chefe!', 'Abre aí que tô na pressão!'],
      espera: ['Tá demorando, visse?', 'Chefe, o app tá apitando aqui!', 'Vou ter que marcar atraso, hein!'],
      vai: ['Partiu, tchau!', 'Valeu, chefe, cinco estrelas!'], desiste: 'Não dá, chefe. Cancelei!' }
  };
  const PEDE = ['Dona Lourdes · Manaíra', 'Júnior do 302 · Tambaú', 'Pousada Brisa Mansa · Cabo Branco', 'Galera da república · Bessa', 'Tia Nena · Cabo Branco', 'Escritório do 12º andar · Tambaú', 'Seu Valdemar · Altiplano', 'Kátia da academia · Manaíra'];
  const OBS = ['Capricha no gelo!', 'Sem pressa não, tô com fome!', 'É aniversário de mainha, manda bonito.', 'Toca o interfone duas vezes que o porteiro é mouco.', 'Se faltar alguma coisa, me liga, viu?', 'Não esquece o canudinho, pelo amor de Deus.', 'Manda o mais geladinho que tiver.', 'Bota um sorriso na sacola.'];
  const NOMES_A = ['Uma estrela de jeito nenhum', 'Péssimo', 'Mais ou menos', 'Bom', 'Arretado'];
  const fmtNota = n => n.toFixed(1).replace('.', ',');
  const comoM = (M, p) => p.quem[1] ? `${p.quem[0]} e ${M === MOTOS.jegue ? 'o jegue' : ''} ${p.quem[1]}`.replace('  ', ' ') : p.quem[0];
  const ftxt = (t, p) => t.replace(/\{b\}/g, p.quem[1] || 'o bicho');
  function agendaPedidos() {
    if (!S.app) S.app = { nota: 4.5, feitos: 0, perdidos: 0 };
    const n = S.dia === 1 ? 0 : S.dia === 2 ? 1 : S.app.nota >= 4.6 ? 2 : S.app.nota < 3.5 && Math.random() < 0.5 ? 0 : 1;
    const ts = [rnd(8.5, 10.5), rnd(13, 16.5)].slice(0, Math.max(n, 0)).map(h => Math.max(h * 60, S.min + 40));
    if (n === 1 && S.dia > 1 && Math.random() < 0.5) ts[0] = rnd(12, 16.5) * 60;
    S.pedidos = ts.sort((a, b) => a - b); S.ped = null; S.st.app = { feitos: 0, ganho: 0, perdidos: 0 };
  }
  function tocaPedido() {
    const ok = naLoja().filter(id => S.prat[id] + S.estoque[id] > 0);
    if (!ok.length) return;
    const ids = ok.sort(() => Math.random() - 0.5).slice(0, Math.min(ok.length, pick([2, 2, 3, 3, 4])));
    const itens = ids.map(id => [id, PROD[id].cat === 'lanche' ? 1 : pick([1, 1, 2, 2, 3])]);
    const veiculo = S.dia === 1 ? 'moto' : pick(['bicicleta', 'jegue', 'moto']), M = MOTOS[veiculo];
    const total = itens.reduce((a, [id, q]) => a + q * precoEf(id), 0);
    S.ped = { estado: 'toca', toca: 22, tocaMax: 22, cliente: pick(PEDE), obs: pick(OBS), itens, total, veiculo, quem: pick(M.quem), sacola: 'nada', pegos: {} };
    SOM.fx('celular'); celAberto = true; const ensApp = ensina('app', () => cel.querySelector('[data-cel=aceita]'), 'Pedido no iVexadin!', 'Aceite, monte a sacola na prateleira e leve pro entregador na porta antes que ele perca a paciência.', 'Mainha');
    if (!S.app.feitos && !dicaVista.app && !ensApp) { dicaVista.app = true; recado('Mainha', 'Tocou o celular! É o iVexadin, o app de entrega do bairro. Aceita, monta a sacola e leva pro entregador na porta antes que ele perca a paciência.'); }
  }
  function aceitaPedido() {
    const p = S.ped; if (!p || p.estado !== 'toca') return;
    const M = MOTOS[p.veiculo];
    p.estado = 'aceito'; p.chegaEm = S.min + M.demora * rnd(0.8, 1.15); SOM.fx('clique');
  }
  function recusaPedido(sozinho) {
    const p = S.ped; if (!p) return;
    S.app.nota = Math.max(1, S.app.nota - (sozinho ? 0.15 : 0.05));
    fimPedido(false, sozinho ? 'Ninguém atendeu o celular. O pedido foi pra Os Parceiros.' : 'Pedido recusado. O app não gosta, mas entende.');
  }
  function fimPedido(ok, txt, extra) {
    const p = S.ped; if (!p) return;
    p.estado = 'fim'; p.res = { ok, txt, ...(extra || {}) }; p.fimT = 9;
    if (!ok) { S.app.perdidos++; S.st.app.perdidos++; }
  }
  const pertoProd = id => { const [px, py] = posProd(id); return [px + (px < 12 ? 2 : 0), py + (px < 12 ? 0 : 1)]; };
  function montaSacola() {
    const p = S.ped; if (!p || p.estado !== 'aceito' || p.sacola !== 'nada' || J.tarefa || fase !== 'expediente') return;
    p.sacola = 'montando';
    J.tarefa = { etapa: 'sacola', ids: p.itens.map(i => i[0]), k: 0 }; J.local = 'fora'; J.leva = 'sacola';
    J.path = rota([J.x, J.y], pertoProd(J.tarefa.ids[0])); desenhaCaixa(); desenhaFaixa();
  }
  function levaSacola() {
    const p = S.ped; if (!p || p.sacola !== 'pronta' || !p.ent || p.ent.estado !== 'esperando' || J.tarefa) return;
    J.tarefa = { etapa: 'entrega' }; J.local = 'fora'; J.leva = 'sacola';
    J.path = rota([J.x, J.y], [L.porta[0] - 3, L.porta[1]]).concat([[L.calcada + 0.5, L.porta[1]]]); desenhaCaixa(); desenhaFaixa();
  }
  function devolveSacola(p) { for (const id in p.pegos) { const v = Math.min(PRAT - S.prat[id], p.pegos[id]); S.prat[id] += v; S.estoque[id] += p.pegos[id] - v; } p.pegos = {}; }
  function chamaEntregador(p) {
    const M = MOTOS[p.veiculo], x = L.calcada + 4, de = Math.random() < 0.5;
    const spec = { ...specAleatorio(), ...M.spec, c1: '#f07a2a', c2: p.veiculo === 'moto' ? '#ffd23a' : '#f07a2a', padrao: 'lisa', extra: null };
    const e = { id: ++seq, app: true, veiculo: p.veiculo, nome: p.quem[0], spec, x, y: de ? -10 : 60 + FY, dir: de ? '+y' : '-y', estado: 'vindo', cesta: [], log: [], pac: M.pac, pacMax: M.pac, falaCd: 6 };
    e.path = [[x, L.porta[1] - (de ? 3 : 1)]]; e.saida = de ? 62 + FY : -12;
    p.ent = e; passantes.push(e); SOM.fx(M.som);
  }
  function tickEntregador(e, dt, fim) {
    const p = S.ped, M = MOTOS[e.veiculo];
    if (!p || p.ent !== e) { if (e.estado !== 'indo') { e.estado = 'indo'; e.path = [[e.x, e.saida]]; } return; }
    if (e.estado === 'vindo' && fim) { e.estado = 'esperando'; diz(e, ftxt(pick(M.chega), p), 3.5); SOM.fx(M.som); }
    else if (e.estado === 'esperando') {
      e.pac -= dt * (p.sacola === 'pronta' ? 0.7 : 1);
      e.falaCd -= dt;
      if (e.falaCd <= 0) { e.falaCd = rnd(7, 11); diz(e, ftxt(pick(M.espera), p), 3); if (Math.random() < 0.5) SOM.fx(M.som); }
      if (e.pac <= 0) {
        diz(e, ftxt(M.desiste, p), 3.5); e.estado = 'indo'; e.path = [[e.x, e.saida]];
        if (J.tarefa && (J.tarefa.etapa === 'entrega' || J.tarefa.etapa === 'sacola' || J.tarefa.etapa === 'sacolaVolta')) voltaCaixa();
        devolveSacola(p); S.app.nota = Math.max(1, S.app.nota - 0.4); mudaFama(-2); SOM.fx('reclama');
        fimPedido(false, `${p.quem[0]} cansou de esperar e foi embora. A nota no app caiu.`);
      }
    }
  }
  function entregaSacola() {
    const p = S.ped, e = p && p.ent; if (!p || !e) return;
    const M = MOTOS[p.veiculo], pedido = p.itens.reduce((a, i) => a + i[1], 0), veio = Object.values(p.pegos).reduce((a, n) => a + n, 0);
    const frac = pedido ? veio / pedido : 0, folga = e.pac / e.pacMax;
    const est = frac < 0.5 ? 2 : frac < 1 ? 3 : folga > 0.55 ? 5 : folga > 0.2 ? 4 : 3;
    const valor = Object.entries(p.pegos).reduce((a, [id, n]) => a + n * precoEf(id), 0), taxa = Math.round(valor * 0.12), gorjeta = est === 5 ? 3 : est === 4 ? 1 : 0;
    const liq = valor - taxa + gorjeta;
    S.caixa += liq; S.st.receita += liq; S.recHora[clamp(Math.floor(S.min / 60) - 6, 0, 13)] += liq;
    for (const [id, n] of Object.entries(p.pegos)) { S.st.vendas[id] = (S.st.vendas[id] || 0) + n; S.st.lucro[id] = (S.st.lucro[id] || 0) + n * (precoEf(id) - custo(id)); }
    S.app.nota = Math.round((S.app.nota * 0.75 + est * 0.25) * 10) / 10; S.app.feitos++; S.st.app.feitos++; S.st.app.ganho += liq;
    if (est >= 4) { mudaFama(2); S.st.app5 = (S.st.app5 || 0) + 1; }
    flutua(J, '+' + liq + ' contos', 'bom'); SOM.fx('entrega'); chuvaMoedas(J, 4); if (est >= 4) confete(J, 18);
    diz(e, ftxt(pick(M.vai), p), 3); e.estado = 'indo'; e.path = [[e.x, e.saida]];
    const falta = p.itens.filter(([id, q]) => (p.pegos[id] || 0) < q).map(([id]) => PROD[id].nome.toLowerCase());
    fimPedido(true, falta.length ? `Faltou ${falta.join(' e ')}. ${p.cliente.split(' · ')[0]} reclamou no app.` : est === 5 ? `${p.cliente.split(' · ')[0]}: “Chegou voando! Arretado!”` : `${p.cliente.split(' · ')[0]}: “Chegou, mas demorou um tiquinho.”`, { est, liq, taxa, gorjeta });
  }
  function tickApp(dt, fechou) {
    if (!S.pedidos) return;
    if (!fechou && !S.ped && S.pedidos.length && S.min >= S.pedidos[0]) { S.pedidos.shift(); if (S.min < 18.5 * 60) tocaPedido(); }
    const p = S.ped;
    if (p) {
      if (p.estado === 'toca') { p.toca -= dt; if (p.toca <= 0 || fechou) recusaPedido(true); }
      else if (p.estado === 'aceito' && !p.ent) { if (fechou) { devolveSacola(p); if (J.tarefa && J.tarefa.etapa.startsWith('sacola')) voltaCaixa(); fimPedido(false, 'A loja fechou antes do entregador chegar. Pedido cancelado.'); } else if (S.min >= p.chegaEm) chamaEntregador(p); }
      else if (p.estado === 'fim') { p.fimT -= dt; if (p.fimT <= 0) S.ped = null; }
    }
    desenhaCel();
  }
  // o celular no canto da cena
  const cel = el('div', 'cel'); cel.hidden = true; $('#palco').append(cel); cel.setAttribute('role', 'region'); cel.setAttribute('aria-label', 'Celular: app de entrega iVexadin');
  let celHtml = '', celAberto = true;
  const icoV = v => iconURL('v:' + v, CENA.montado(v, { ...DAMIAO, ...MOTOS[v].spec, c1: '#f07a2a', c2: v === 'moto' ? '#ffd23a' : '#f07a2a', padrao: 'lisa' }, '+y'), 1);
  const estrelas = n => '<span class="cel-est" aria-label="' + n + ' estrelas">' + [1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('') + '</span>';
  function desenhaCel() {
    const p = S && S.ped;
    if (!p || fase !== 'expediente') { cel.hidden = true; celHtml = ''; return; }
    cel.hidden = false;
    const M = MOTOS[p.veiculo], quem = comoM(M, p), cli = p.cliente.split(' · ');
    const topo = `<div class="cel-top"><b class="cel-logo"><span class="cel-i">i</span>Vexadin<i>!</i></b><span class="cel-nota">★ ${fmtNota(S.app.nota)}</span><button type="button" class="cel-min" data-cel="min" aria-label="${celAberto ? 'Minimizar' : 'Abrir'} o celular">${celAberto ? '–' : '+'}</button></div>`;
    let corpo = '';
    if (!celAberto) corpo = `<p class="cel-mini">${p.estado === 'toca' ? 'Pedido novo! Toca aqui.' : p.estado === 'fim' ? (p.res.ok ? 'Entregue!' : 'Pedido perdido') : p.sacola === 'pronta' ? 'Sacola pronta' : p.ent ? 'Entregador na porta!' : 'Pedido aceito'}</p>`;
    else if (p.estado === 'toca') {
      corpo = `<p class="cel-k">Pedido novo</p><h4>${esc(cli[0])}<small>${esc(cli[1])}</small></h4>
        <ul class="cel-it">${p.itens.map(([id, q]) => `<li>${imgP(id, 'mini')}<span>${q}× ${esc(PROD[id].nome)}</span><b class="num">${q * precoEf(id)}</b></li>`).join('')}</ul>
        <p class="cel-obs">“${esc(p.obs)}”</p>
        <div class="cel-tot"><span>Total</span><b class="num">${p.total}</b><small>o app fica com ${Math.round(p.total * 0.12)}</small></div>
        <div class="cel-vei"><img src="${icoV(p.veiculo)}" alt=""><span>Vem ${M.como}<b>${esc(quem)}</b><small>chega em uns ${M.demora} min</small></span></div>
        <div class="cel-bar"><i></i></div>
        <div class="cel-bts"><button type="button" data-cel="recusa">Recusar</button><button type="button" class="prim" data-cel="aceita">Aceitar</button></div>`;
    } else if (p.estado === 'aceito') {
      const e = p.ent, st = !e ? `${esc(quem)} tá a caminho ${M.como}` : e.estado === 'vindo' ? `${esc(quem)} chegando na rua` : `${esc(quem)} esperando na porta`;
      const bt = p.sacola === 'nada' ? `<button type="button" class="prim" data-cel="sacola" ${J.tarefa ? 'disabled' : ''}>Montar a sacola</button>${J.tarefa ? '<small class="cel-aviso">Termine o que está fazendo primeiro.</small>' : ''}`
        : p.sacola === 'montando' ? `<button type="button" disabled>Montando a sacola...</button>`
        : e && e.estado === 'esperando' ? `<button type="button" class="prim" data-cel="leva" ${J.tarefa ? 'disabled' : ''}>Levar pro entregador</button>`
        : `<button type="button" disabled>Sacola pronta no balcão</button>`;
      corpo = `<p class="cel-k">Pedido de ${esc(cli[0])}</p>
        <ul class="cel-it ck">${p.itens.map(([id, q]) => { const g = p.pegos[id]; const cl = g == null ? '' : g >= q ? 'ok' : 'falta'; return `<li class="${cl}">${imgP(id, 'mini')}<span>${q}× ${esc(PROD[id].nome)}</span><b>${g == null ? '' : g >= q ? '✓' : g + '/' + q}</b></li>`; }).join('')}</ul>
        <div class="cel-vei"><img src="${icoV(p.veiculo)}" alt=""><span>${st}${e && e.estado === 'esperando' ? '<small>paciência</small>' : ''}</span></div>
        ${e && e.estado === 'esperando' ? '<div class="cel-bar pac"><i></i></div>' : ''}
        <div class="cel-bts um">${bt}</div>`;
    } else {
      const r = p.res;
      corpo = r.ok ? `<p class="cel-k">Entregue</p>${estrelas(r.est)}<p class="cel-nm">${NOMES_A[r.est - 1]}</p>
        <dl class="cel-dl"><div><dt>Venda</dt><dd class="num">${r.liq - r.gorjeta + r.taxa}</dd></div><div><dt>Taxa do app</dt><dd class="num">−${r.taxa}</dd></div>${r.gorjeta ? `<div><dt>Gorjeta</dt><dd class="num">+${r.gorjeta}</dd></div>` : ''}<div class="t"><dt>Entrou</dt><dd class="num">${r.liq}</dd></div></dl><p class="cel-obs">${esc(r.txt)}</p>`
        : `<p class="cel-k ruim">Pedido perdido</p><p class="cel-obs">${esc(r.txt)}</p>`;
    }
    const h = topo + corpo;
    cel.classList.toggle('toca', p.estado === 'toca'); cel.classList.toggle('mini', !celAberto);
    if (h !== celHtml) { cel.innerHTML = h; celHtml = h; }
    const bar = cel.querySelector('.cel-bar i');
    if (bar) bar.style.width = clamp(p.estado === 'toca' ? p.toca / p.tocaMax : p.ent ? p.ent.pac / p.ent.pacMax : 0, 0, 1) * 100 + '%';
  }
  cel.onclick = ev => {
    const b = ev.target.closest('[data-cel]');
    if (!b) { if (!celAberto) { celAberto = true; desenhaCel(); } return; }
    const a = b.dataset.cel;
    if (a === 'min') celAberto = !celAberto;
    else if (a === 'aceita') aceitaPedido();
    else if (a === 'recusa') recusaPedido(false);
    else if (a === 'sacola') montaSacola();
    else if (a === 'leva') levaSacola();
    desenhaCel();
  };

  function avisaPico(pk) {
    const vazias = naLoja().filter(id => S.prat[id] <= 2).length;
    recado('Painho', `${pk.nome} chegando! Vem umas ${pk.n} pessoas de uma vez.${vazias ? ' Repõe o que está acabando agora, que depois não dá tempo.' : ' Fica no caixa.'}`);
    const f = el('div', 'faixa-pico'); f.innerHTML = `<b>${esc(pk.nome)}</b><small>em 20 minutos</small>`; $('#palco').append(f);
    if (CEL.on()) recado('Daqui a 20 min', pk.nome);
    SOM.fx('galo'); setTimeout(() => f.remove(), 4200);
  }
  // aluguel de guarda-sol na areia: 36 contos no sol (4 aluguéis de 9), 18 nublado, nada com chuva; cada aluguel aparece na hora
  const GUARDA_SOL = [[8, 51], [20, 52], [32, 51], [44, 52]];
  function tickSol() {
    if (!(ehBarraca() && S.up.guardasol)) return;
    if (S.solAlug == null) S.solAlug = (S.hoje.clima === 'sol' ? [9, 11, 13.5, 15.5] : S.hoje.clima === 'chuva' ? [] : [10.5, 14]).map((h, i) => ({ t: h * 60, g: S.hoje.clima === 'sol' ? i : i * 2 + 1 })).filter(a => a.t >= S.min - 30);
    while (S.solAlug.length && S.min >= S.solAlug[0].t) {
      const a = S.solAlug.shift(), [x, y] = GUARDA_SOL[a.g];
      if (S.hoje.chove) { flutua({ x, y }, 'guarda-sol fechado: choveu', 'ruim'); continue; }
      S.caixa += 9; S.st.receita += 9; S.st.sol = (S.st.sol || 0) + 9;
      flutua({ x, y }, '+9 · aluguel do guarda-sol', 'bom'); SOM.fx('moeda'); hud();
    }
  }
  function tick(dt) {
    passo++;
    for (const e of clientes.concat(passantes, [J], equipe)) if (e.fala) { e.falaT -= dt; if (e.falaT <= 0) { e.fala.remove(); e.fala = null; } }
    if (fase !== 'expediente' || pausado || evento || moEntrando || decidindo) return;
    dt *= vel;
    S.min += dt * MIN_POR_SEG;
    const fechou = S.min >= 20 * 60;
    while (!fechou && S.chegadas.length && S.chegadas[0].t <= S.min) chega(S.chegadas.shift());
    if (!fechou && S.promos && S.promos.length && Math.random() < dt * 0.012 * S.promos.length) chega({ t: S.min });
    if (S.enc && !S.enc.saiu && S.min >= S.enc.chega) { S.enc.saiu = true; chamaDamiao(); }
    for (const pk of S.picos || []) if (!pk.avisou && S.min >= pk.t - 20) { pk.avisou = true; avisaPico(pk); }
    if (S.evento && !S.evento.feito && S.min >= S.evento.t) { S.evento.feito = true; abreEvento(); }
    tickMomentos(); tickMomentoAtivo(dt); tickEnc(dt); tickSol();
    if (S.chuvaHora && !S.hoje.chove && S.min >= S.chuvaHora) { S.hoje.chove = true; recado('Painho', 'Começou a chover. O movimento vai cair, mas o café sai mais.'); }
    for (const c of clientes) {
      if (c.estado === 'saindo') { anda(c, dt, 10); continue; }
      if (c.estado === 'entrando') { if (anda(c, dt, 10)) vaiPegar(c); continue; }
      if (c.estado === 'indo') { if (anda(c, dt, 9)) pega(c); continue; }
      if (c.estado === 'pegando') {
        c.espera -= dt;
        if (c.espera <= 0 && !c.perdeu && !c.raro && !c.fixo && S.dia >= 2 && c.lista && c.lista.length && Math.random() < 0.07) {
          c.perdeu = true; c.estado = 'perdido'; c.espera = 30; diz(c, pick(['Onde é que fica o colorau, hein?', 'Moço, cadê o fermento?', 'Oxe, mudaram tudo de lugar!', 'Tem extrato de tomate aqui?']), 3.2); continue;
        }
        if (c.espera <= 0) vaiPegar(c); continue;
      }
      if (c.estado === 'perdido') { c.espera -= dt; c.dir = (Math.floor(c.espera / 2) % 2) ? '-x' : '+y'; if (c.espera <= 0 && !c.ajuda) { S.st.perdido = (S.st.perdido || 0) + 1; mudaFama(-1); sai(c, 'Não achei nada. Vou embora.'); } continue; }
      if (c.estado === 'procurando') {
        c.espera -= dt; c.dir = '-x';
        if ((S.prat[c.alvo] || 0) > 0) { diz(c, 'Ah, chegou!', 2); pega(c); }
        else if (c.espera <= 0) { diz(c, 'Acabou, foi? Deixa.', 2.5); c.lista.shift(); vaiPegar(c); }
        continue;
      }
      if (c.estado === 'fila') {
        anda(c, dt, 9);
        if (!c.path || !c.path.length) c.dir = c.lugar === 0 ? '-y' : '+x';
        c.pac -= dt * (S.up.cadeiras ? 0.7 : 1) * (S.up.radio ? 0.85 : 1) * (equipe.some(F => F.tino === 'papo') ? 0.77 : 1) * (c.lugar === 0 ? 1 : 0.8) * (S.calmaAte && S.min < S.calmaAte ? 0.4 : 1);
        if (c.lugar === 0 && (!c.path || !c.path.length) && !caixaDe) { const F = funcCaixa(); if (F && J.local !== 'caixa') { if (!F.atende && F.posto) funcAtende(F, c); } else abreCaixa(c); }
        if (!c.falou && c.lugar > 0 && Math.random() < dt * 0.045) {
          c.falou = true;
          diz(c, c.pac / c.pacMax < 0.5 ? pick(['Essa fila anda?', 'Oxe, demora, viu?', 'Cadê a pessoa do caixa?']) : fala('fila'), 3);
        }
      } else if (c.estado === 'pagando') c.pac -= dt * (J.local === 'caixa' ? 0.6 : 1.2) * (S.up.formica ? 0.85 : 1);
      if ((c.estado === 'fila' || c.estado === 'pagando') && c.pac <= 0) {
        S.st.demora++; mudaFama(-3);
        sai(c, J.local === 'caixa' || funcCaixa() ? 'Demorou, viu! Deixa as coisas aí.' : 'Não tem ninguém no caixa! Vou embora.');
      }
    }
    if ((passo & 7) === 0) { if (caixaDe) { const p = cxEl.querySelector('.freg .pac i'), h = cxEl.querySelector('.hum'); if (p) p.style.width = clamp(caixaDe.pac / caixaDe.pacMax, 0, 1) * 100 + '%'; if (h) { const [t, k] = humor(caixaDe); if (h.textContent !== t) { h.textContent = t; h.className = 'hum ' + k; } } } else if ((passo & 63) === 0) desenhaCaixa(); }
    clientes = clientes.filter(c => { const fim = c.estado === 'saindo' && (!c.path || !c.path.length); if (fim) limpa(c); return !fim; });
    passoJogador(dt); tickEquipe(dt); tickSalao(dt);
    tickPassantes(dt);
    tickApp(dt, fechou);
    if (fechou) {
      if (J.tarefa && J.tarefa.livre && !J.leva) voltaCaixa();
      for (const c of clientes.slice()) if (c.estado !== 'saindo' && c.estado !== 'pagando' && c.estado !== 'fila') sai(c, 'Já tá fechando? Amanhã eu volto.');
      if (!clientes.length && !passantes.some(e => e.damiao) && !J.tarefa && !(S.ped && S.ped.ent && S.ped.estado === 'aceito')) fechaDia();
    }
  }

  // ===== falas em cima da cabeça, números subindo =====
  const camadaUI = $('#ui');
  const nomeTipo = c => c.nome || ({ avexado: 'Avexado', pirangueiro: 'Pirangueiro', fofoqueira: 'Fofoqueira', comum: 'Freguês', fixo: 'Freguês' })[c.tipo] || 'Freguês';
  function limpa(e) { if (e.fala) { e.fala.remove(); e.fala = null; } if (e.pb) { e.pb.remove(); e.pb = null; } if (e.st) { e.st.remove(); e.st = null; } }
  // celular (Gustavo 11/12): conversa de ambiente (oi, olhar, passante) no máximo uma a cada 7 s e só metade das vezes;
  // o que importa para jogar (caixa, troco, produto em falta) sempre aparece
  let ultAmb = 0;
  function dizAmb(e, txt, seg) {
    if (CEL.on()) { const t = performance.now(); if (t - ultAmb < 7000 || Math.random() < 0.5) return; ultAmb = t; }
    diz(e, txt, seg);
  }
  function diz(e, txt, seg) {
    if (!e.fala) { e.fala = el('div', 'dz'); camadaUI.append(e.fala); }
    e.fala.textContent = txt; e.falaT = seg || 3;
    if (fase === 'expediente' || fase === 'fecha') SOM.murmura(e === J ? 'voce' : (e.nome || e.id), txt);
    if (e.log && S) { e.log.push([S.min, txt]); if (e.log.length > 14) e.log.shift(); }
  }
  function posiciona() {
    const PW = camadaUI.clientWidth, PH = camadaUI.clientHeight, postos = [];
    const bate = r => postos.some(q => r.x < q.x + q.w + 4 && r.x + r.w + 4 > q.x && r.y < q.y + q.h + 4 && r.y + r.h + 4 > q.y);
    const coloca = (el, x, y) => {
      const w = el.offsetWidth, h = el.offsetHeight, r = { x: clamp(x - w / 2, 2, Math.max(2, PW - w - 2)), y: y - h, w, h };
      for (let k = 0; k < 30 && bate(r); k++) r.y -= 6;
      postos.push(r); el.style.left = r.x + 'px'; el.style.top = r.y + 'px';
    };
    const gente = clientes.concat(passantes, [J], equipe).filter(e => e.fala);
    for (const e of gente) {
      if (e.func && vista === 'fora') { e.fala.style.left = '-999px'; e.ax = null; continue; }
      if (e === J || e.func) { const [sx, sy] = tela(e.x, e.y, 18); e.ax = sx / cv.width * PW; e.ay = sy / cv.height * PH; }
      else if (e.vx == null) { e.fala.style.left = '-999px'; continue; }
      else { const [sx, sy] = tela(e.vx, e.vy, 18); e.ax = sx / cv.width * PW; e.ay = sy / cv.height * PH; }
    }
    for (const e of gente.filter(e => e.ax != null).sort((a, b) => b.ay - a.ay)) coloca(e.fala, e.ax, e.ay);
    posEtiquetas(); posMomento(PW, PH); posSalao(PW, PH);
    for (const c of clientes) {
      if (c.raro && c.vx != null && vista === 'dentro') {
        if (!c.st) { c.st = el('div', 'raro-st', '★'); camadaUI.append(c.st); }
        const [sx, sy] = tela(c.vx, c.vy, c.fala ? 24 : 21); c.st.style.left = sx / cv.width * PW + 'px'; c.st.style.top = sy / cv.height * PH + 'px'; c.st.hidden = false;
      } else if (c.st) c.st.hidden = true;
      const espera = (c.estado === 'fila' || c.estado === 'pagando') && vista === 'dentro' && fase === 'expediente';
      if (!espera || c.fala) { if (c.pb) c.pb.hidden = true; continue; }
      if (!c.pb) { c.pb = el('div', 'pacb'); c.pb.innerHTML = '<i></i>'; camadaUI.append(c.pb); }
      const f = clamp(c.pac / c.pacMax, 0, 1), [sx, sy] = tela(c.vx, c.vy, 17);
      c.pb.hidden = false; c.pb.style.left = sx / cv.width * PW + 'px'; c.pb.style.top = sy / cv.height * PH + 'px';
      c.pb.className = 'pacb ' + (f > 0.66 ? 'b' : f > 0.33 ? 'm' : 'r'); c.pb.firstChild.style.width = f * 100 + '%';
    }
    const naFachada = !ehBarraca() && vista === 'fora' && !(S && nomeFachada());
    if (S && fase !== 'inicio' && naFachada) {
      const [sx, sy] = naFachada ? tela(49, 25.5, 15.5) : tela(22, 2, 25), k = nomeLoja() + '|' + !!S.up.letreiro + '|' + naFachada;
      letreiro.hidden = false; letreiro.style.left = sx / cv.width * 100 + '%'; letreiro.style.top = sy / cv.height * 100 + '%';
      if (letreiro.dataset.k !== k) { letreiro.dataset.k = k; letreiro.className = 'letreiro' + (naFachada ? ' fachada' + (S.up.letreiro ? ' pintado' : '') : (S.up.letreiro ? ' pintado' : '') + ' praia'); letreiro.innerHTML = `<span>${esc(nomeLoja())}</span>`; }
    } else letreiro.hidden = true;
    placas.forEach((pl, i) => {
      const id = S && fase === 'expediente' && S.promos && S.promos[i];
      if (!id) { pl.hidden = true; pl.dataset.id = ''; return; }
      const [sx, sy] = vista === 'fora' ? (ehBarraca() ? tela(60, i ? 34 : 14, 0) : tela(58, i ? 38 : 8, 1)) : tela(47 + FX, i ? 41 + FY : 28, 1);
      pl.hidden = false; pl.style.left = sx / cv.width * 100 + '%'; pl.style.top = sy / cv.height * 100 + '%';
      const k = id + ':' + precoEf(id);
      if (pl.dataset.id !== k) {
        pl.dataset.id = k;
        pl.innerHTML = `<div class="pl-quadro"><span class="pl-k">${i ? 'Olha a oferta' : 'Promoção'}</span><img src="${icoP(id)}" alt=""><b class="pl-n">${esc(PROD[id].nome)}</b><span class="pl-pr"><s class="num">${S.preco[id]}</s><b class="num">${precoEf(id)}</b><small>contos</small></span></div><i class="pl-pe" aria-hidden="true"></i>`;
      }
    });
  }
  // etiqueta em cima da prateleira: aparece quando está acabando, ou quando o mouse passa
  let realce = null;
  const etiq = {};
  function pontoPrat(id) {
    const [px, py] = posProd(id), irmaos = naLoja().filter(o => { const q = posProd(o); return q[0] === px && q[1] === py; }), k = irmaos.indexOf(id);
    const [x, y] = px < 12 ? [px - 3.5, py] : [px, py - 3.5];
    const [sx, sy] = tela(x, y, 11); return [sx + (k - (irmaos.length - 1) / 2) * 22 * ESC(), sy];
  }
  function posEtiquetas() {
    const PW = camadaUI.clientWidth, PH = camadaUI.clientHeight, vivos = new Set();
    if (S && fase === 'expediente' && vista === 'dentro' && S.prat) for (const id of naLoja()) {
      const n = S.prat[id], ve = n <= 2 || realce === id || (J.tarefa && J.tarefa.id === id);
      if (!ve) continue;
      vivos.add(id);
      let e = etiq[id];
      if (!e) { e = etiq[id] = el('button', 'etq'); e.type = 'button'; e.dataset.id = id; e.onclick = () => clicaPrateleira(id); camadaUI.append(e); }
      const dp = S.estoque[id], indo = J.tarefa && J.tarefa.id === id;
      const cl = 'etq ' + (n === 0 ? 'vazio' : n <= 2 ? 'pouco' : 'ok') + (realce === id ? ' realce' : '') + (indo ? ' indo' : '');
      const h = `<img src="${icoP(id)}" alt=""><b class="num">${n}</b>${indo ? '<small>indo...</small>' : n < PRAT && dp && !J.tarefa ? '<i class="mais" aria-hidden="true">+</i>' : !dp && n <= 2 ? '<small>sem estoque</small>' : ''}`;
      if (e.className !== cl) e.className = cl;
      if (e._h !== h) { e.innerHTML = h; e._h = h; e.setAttribute('aria-label', `${PROD[id].nome}: ${n} na prateleira${dp ? ', clique para repor' : ''}`); }
      const [sx, sy] = pontoPrat(id); e.style.left = sx / cv.width * PW + 'px'; e.style.top = sy / cv.height * PH + 'px';
    }
    for (const id in etiq) if (!vivos.has(id)) { etiq[id].remove(); delete etiq[id]; }
  }
  const letreiro = el('div', 'letreiro'); letreiro.hidden = true; camadaUI.append(letreiro);
  const placas = [el('div', 'placa'), el('div', 'placa')]; placas.forEach(p => { p.hidden = true; camadaUI.append(p); });
  function flutua(e, txt, tom) {
    const [sx, sy] = tela(e.vx != null ? e.vx : e.x, e.vy != null ? e.vy : e.y, 14);
    const f = el('div', 'flu ' + (tom || ''), txt); f.style.left = sx / cv.width * 100 + '%'; f.style.top = sy / cv.height * 100 + '%';
    camadaUI.append(f); setTimeout(() => f.remove(), 1800);
  }
  // recados entram em fila: um de cada vez, e esperam a faixa de momento ou a decisão terminar
  let recadoT = null, recAtivo = false; const filaRec = [];
  function recado(quem, txt) {
    if (filaRec.some(x => x[1] === txt) || $('#recado').dataset.txt === txt && recAtivo) return;
    filaRec.push([quem, txt]); if (filaRec.length > 3) filaRec.shift();   // recado velho perde a vez
    if (!recAtivo) proxRecado();
  }
  // celular: só o essencial (até o primeiro ponto ou dois-pontos, no máximo ~70 letras)
  function curto(t) { t = String(t); let c = (t.match(/^.*?[.!?:](?=\s|$)/) || [t])[0].replace(/:$/, '');
    if (c.length > 72) { c = c.slice(0, 70); c = c.slice(0, c.lastIndexOf(' ')) + '…'; } return c; }
  function proxRecado() {
    const r = $('#recado');
    if (!filaRec.length) { recAtivo = false; return; }
    if (moEntrando || decidindo) { recAtivo = true; clearTimeout(recadoT); recadoT = setTimeout(proxRecado, 500); return; }
    const [quem, txt0] = filaRec.shift(); recAtivo = true;
    // celular (Gustavo 11/12): recado curto, só a primeira frase
    const txt = CEL.on() ? curto(txt0) : txt0;
    r.textContent = ''; r.dataset.txt = txt0; r.append(el('b', null, quem), el('span', null, txt)); r.hidden = false; r.classList.remove('entra'); void r.offsetWidth; r.classList.add('entra');
    if (filaRec.length) r.append(el('small', 'rec-mais', `+${filaRec.length}`));
    clearTimeout(recadoT); recadoT = setTimeout(someRecado, CEL.on() ? 3800 : filaRec.length ? 5000 : 7000);
  }
  function someRecado() { const r = $('#recado'); r.hidden = true; r.dataset.txt = ''; clearTimeout(recadoT); recadoT = setTimeout(proxRecado, 350); }
  $('#recado').addEventListener('click', someRecado);
  function guia(alvo, txt, seg) {
    if (!alvo || S.dia > 3 || OPC.dicas === false) return;
    const r = alvo.getBoundingClientRect(); if (!r.width) return;
    const g = el('div', 'guia'); g.innerHTML = `<span>${esc(txt)}</span><i aria-hidden="true"></i>`;
    g.style.left = r.left + r.width / 2 + 'px'; g.style.top = r.top + 'px'; document.body.append(g);
    setTimeout(() => g.remove(), (seg || 5) * 1000);
  }
  // ===== v88+: tutorial na hora em que acontece (Gustavo 12/12) =====
  // ensina(k, alvo, titulo, texto): na primeira vez que a coisa acontece, o jogo pausa, só o lugar de tocar fica aceso
  // (com um anel pulsando) e Painho explica em uma ou duas linhas. Tocar no lugar aceso faz a ação e segue o jogo.
  // formulário de playtest (Typeform): o link entra aqui; vazio = nada aparece
  const FORM_URL = 'https://form.typeform.com/to/c1yGhQ54', FORM_VER = 'v92';
  const abreForm = de => { if (!FORM_URL) return; META.formAberto = (META.formAberto || 0) + 1; gravaMeta();
    const q = { dia: S ? S.dia : 0, faliu: de === 'faliu' ? 'sim' : 'nao', versao: FORM_VER, de };
    window.open(FORM_URL + '#' + Object.entries(q).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&'), '_blank', 'noopener'); };
  function pedeForm() {
    if (!FORM_URL || META.formPedido || !S || S.dia !== 2 || fase !== 'noite') return;
    if (document.querySelector('.cj-veu.on') || ensEl) { setTimeout(pedeForm, 1200); return; }
    META.formPedido = 1; gravaMeta();
    if (CEL.on()) CEL.janela('Dá dois minutinhos?', `<div class="cel-form"><img src="${rostoDev(PAIS.mainha)}" alt=""><p>O jogo ainda está sendo feito, e a sua opinião muda o que vem depois. São umas perguntas rapidinhas.</p></div>`,
      { cls: 'cj-form', pe: '<button type="button" class="bt-ter" data-f="depois">Depois</button><button type="button" class="prim" data-f="vai">Responder</button>', clique: ev => { const b = ev.target.closest('[data-f]'); if (!b) return; CEL.fechaJanela(); if (b.dataset.f === 'vai') abreForm('dia2'); else recado('Mainha', 'Tá certo! Fica no menu ☰, em Dar opinião.'); } });
    else recado('Mainha', 'Dá dois minutinhos? Conta o que você está achando do jogo: menu ☰ › Dar opinião.');
  }
  let ensEl = null, ensFila = [];
  const ENS_MAX_DIA = 3;
  function ensina(k, alvo, tit, txt, quem = 'Painho') {
    META.ens = META.ens || {};
    if (!S || META.ens[k] || (S.dia > ENS_MAX_DIA && !META.ensDeNovo) || OPC.dicas === false || fase !== 'expediente' && fase !== 'noite') return false;
    if (ensFila.some(x => x[0] === k)) return true;
    ensFila.push([k, alvo, tit, txt, quem]); if (!ensEl) setTimeout(ensProx, 380);
    return true;
  }
  function ensProx() {
    if (ensEl || !ensFila.length) return;
    if (tutEl || evento || moEntrando || decidindo || menuJ || document.querySelector('.cj-veu.on, #inaug')) { setTimeout(ensProx, 700); return; }
    const [k, alvoF, tit, txt, quem] = ensFila.shift();
    const alvo = typeof alvoF === 'function' ? alvoF() : typeof alvoF === 'string' ? $(alvoF) : alvoF;
    const r0 = alvo && alvo.isConnected && alvo.getBoundingClientRect();
    if (!r0 || !r0.width) { setTimeout(ensProx, 200); return; }   // o alvo sumiu: fica para a próxima vez que acontecer
    META.ens[k] = 1; gravaMeta();
    const antes = pausado; pausado = true; hud();
    ensEl = el('div'); ensEl.id = 'ens'; ensEl.setAttribute('role', 'dialog'); ensEl.setAttribute('aria-label', tit);
    ensEl.innerHTML = `<div class="ens-blq" data-l="t"></div><div class="ens-blq" data-l="b"></div><div class="ens-blq" data-l="l"></div><div class="ens-blq" data-l="r"></div>
      <div class="tut-luz ens-luz"></div><span class="ens-anel" aria-hidden="true"></span>
      <div class="ens-card"><img src="${rostoDev(quem === 'Mainha' ? PAIS.mainha : PAIS.painho)}" alt=""><div><small>${esc(quem)}</small><h3>${esc(tit)}</h3><p>${esc(txt)}</p></div><button type="button" class="bt-ter ens-ok">Entendi</button></div>`;
    document.body.append(ensEl);
    const luz = ensEl.querySelector('.ens-luz'), anel = ensEl.querySelector('.ens-anel'), card = ensEl.querySelector('.ens-card');
    let r = r0;
    const poe = () => {
      if (alvo.isConnected) { const q = alvo.getBoundingClientRect(); if (q.width) r = q; }
      const p = 6, L = r.left - p, T = r.top - p, R = r.right + p, B = r.bottom + p;
      Object.assign(luz.style, { left: L + 'px', top: T + 'px', width: R - L + 'px', height: B - T + 'px' });
      const bl = ensEl.querySelectorAll('.ens-blq');
      Object.assign(bl[0].style, { left: 0, top: 0, width: '100%', height: Math.max(0, T) + 'px' });
      Object.assign(bl[1].style, { left: 0, top: B + 'px', width: '100%', bottom: 0 });
      Object.assign(bl[2].style, { left: 0, top: T + 'px', width: Math.max(0, L) + 'px', height: B - T + 'px' });
      Object.assign(bl[3].style, { left: R + 'px', top: T + 'px', right: 0, height: B - T + 'px' });
      anel.style.left = (r.left + r.width / 2) + 'px'; anel.style.top = (r.top + r.height / 2) + 'px';
      // o cartão fica do lado oposto ao alvo, sem cobrir
      const ch = card.offsetHeight, m = 12, topo = CEL.on() ? 52 + m : 70;
      const emBaixo = r.top + r.height / 2 > innerHeight / 2;
      card.style.top = (emBaixo ? Math.max(topo, Math.min(T - ch - m, topo + 40)) : Math.min(innerHeight - ch - m, B + m)) + 'px';
      if (emBaixo && T - ch - m < topo) card.style.top = topo + 'px';
    };
    poe(); const segue = setInterval(poe, 120);
    const fim = () => { if (!ensEl) return; clearInterval(segue); removeEventListener('pointerdown', toque, true); ensEl.remove(); ensEl = null; pausado = antes; hud(); setTimeout(ensProx, 500); };
    // tocar no lugar aceso: fecha a dica antes, e o toque segue para o jogo (a ação acontece)
    const toque = ev => { if (!ensEl) return; if (ev.target.closest && ev.target.closest('.ens-card')) return; const x = ev.clientX, y = ev.clientY; if (x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6) fim(); };
    addEventListener('pointerdown', toque, true);
    ensEl.querySelector('.ens-ok').onclick = () => { SOM.fx('clique'); fim(); };
    SOM.fx('nota');
  }
  const guiado = {};
  function guiaUmaVez(k, alvo, txt, seg) { if (guiado[k] || S.dia > 3) return; guiado[k] = true; setTimeout(() => guia(typeof alvo === 'function' ? alvo() : alvo, txt, seg), 250); }
  function dica(k) {
    if (dicaVista[k] || S.dia > 2) return; dicaVista[k] = true;
    const t = {
      caixa: ['Painho', 'Freguês na frente do caixa: confira o total, clique nas moedas e notas até dar o troco certo e entregue.'],
      repor: ['Mainha', 'Prateleira vazia! Clique no produto lá embaixo (ou na prateleira) e você vai no depósito buscar. Só não deixe o caixa sozinho muito tempo.'],
      fiado: ['Mainha', 'Caderninho é amizade, ' + filhoA() + ', mas também é dinheiro. Vê lá quem paga.'],
      caro: ['Painho', 'Preço alto faz o povo devolver na prateleira. Dá pra baixar clicando no produto.']
    }[k];
    if (t) recado(t[0], t[1]);
  }

  // ===== faixa de produtos (o painel enxuto) =====
  const faixa = $('#faixa'), pop = $('#pop');
  let aberto = null, ultimaFaixa = '';
  function desenhaFaixa() {
    if (!S || !S.prat) { faixa.innerHTML = ''; return; }
    if (fase === 'expediente' && !J.tarefa) { const vz = naLoja().find(id => !S.prat[id] && S.estoque[id]); if (vz && !CEL.on()) ensina('repor', () => faixa.querySelector(`.prod[data-id="${vz}"]`), 'Prateleira vazia!', 'Clique no produto: você vai no depósito buscar. Só não deixe o caixa sozinho muito tempo.', 'Mainha'); }
    const ids = naLoja(), vaz = ids.filter(id => !S.prat[id]).length;
    const h = `<header class="fx-top"><h3>Prateleiras</h3><span class="fx-st">${vaz ? `<b>${vaz}</b> vazia${vaz > 1 ? 's' : ''}` : 'tudo abastecido'}</span></header><div class="fx-grade">` + ids.map(id => {
      const n = S.prat[id], dp = S.estoque[id], cl = n === 0 ? 'vazio' : n <= 2 ? 'pouco' : '';
      const indo = J.tarefa && J.tarefa.id === id;
      const st = indo ? 'repondo...' : n === 0 ? (dp ? 'vazia' : 'acabou') : n <= 2 ? 'acabando' : 'dep. ' + dp;
      return `<button type="button" class="prod ${cl}${aberto === id ? ' on' : ''}${indo ? ' indo' : ''}" data-id="${id}" style="--c:${PROD[id].cor[0]}" aria-label="${PROD[id].nome}: ${n} na prateleira, ${dp} no depósito">
        <span class="p-ic">${imgP(id)}</span><span class="nm">${PROD[id].nome}</span><span class="p-n"><b class="num">${n}</b><small>/${PRAT}</small></span>
        <span class="p-bar">${Array.from({ length: PRAT }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><small class="p-st">${st}</small></button>`;
    }).join('') + `</div><button type="button" class="volta" id="bVolta" ${J.local === 'caixa' && !J.tarefa ? 'hidden' : ''}>Voltar ao caixa</button>`;
    if (h !== ultimaFaixa) { faixa.innerHTML = h; ultimaFaixa = h; }
    desenhaPop();
  }
  // etiqueta de preço (Gustavo 11/12): o preço de venda mora numa etiqueta de papel, diferente do − / + da quantidade
  const etqTxt = e => e === 'caro' ? 'caro pro povo' : e === 'barato' ? 'baratinho' : 'preço justo';
  const etiqueta = (pr, etq, menos, mais) => `<div class="etq-preco ${etq}"><button type="button" class="etq-bt" ${menos} aria-label="Baixar o preço">−</button><span class="etq-v"><b class="num">${pr}</b><small>${etqTxt(etq)}</small></span><button type="button" class="etq-bt" ${mais} aria-label="Subir o preço">+</button></div>`;
  let ultimoPop = '';
  function desenhaPop() {
    if (!aberto || fase !== 'expediente') { if (!pop.hidden) { pop.hidden = true; pedeFolha(); } ultimoPop = ''; return; }
    const id = aberto, p = PROD[id], rz = S.preco[id] / p.justo, etq = rz > 1.15 ? 'caro' : rz < 0.95 ? 'barato' : 'justo';
    const un = custo(id) + 2;
    const h = CEL.on() ? `<button type="button" class="x x-fora" data-pop="fecha" aria-label="Fechar">✕</button>
      <div class="pp-cab"><h4>${p.nome}</h4><small>${S.prat[id]} de ${PRAT} na prateleira · ${S.estoque[id] ? S.estoque[id] + ' no depósito' : 'depósito vazio'}</small></div>
      <div class="pp-duas"><button type="button" class="prim" data-pop="repor" ${!S.estoque[id] || S.prat[id] >= PRAT || J.tarefa ? 'disabled' : ''}>Repor<small>${S.prat[id] >= PRAT ? 'prateleira cheia' : S.estoque[id] ? 'tem ' + S.estoque[id] + ' no depósito' : 'depósito vazio'}</small></button><button type="button" class="prim" data-pop="enc" ${S.enc || S.caixa < un * 6 ? 'disabled' : ''}>Pedir mais<small>${S.enc ? 'já tem pedido' : `6 por ${un * 6}`}</small></button></div>
      <button type="button" class="pp-placa" data-pop="placa" aria-pressed="${emPromo(id)}" ${!emPromo(id) && (S.promos || []).length >= 2 ? 'disabled' : ''}>${emPromo(id) ? 'Tirar a placa da calçada' : 'Anunciar na calçada'}<small>${(S.promos || []).length} de 2 placas</small></button>
      <span class="pp-rot">Preço de venda</span>${etiqueta(S.preco[id], etq, 'data-pop="p-"', 'data-pop="p+"')}
      ${S.enc ? `<p class="mini">Seu Damião traz ${S.enc.qtd} de ${PROD[S.enc.id].nome.toLowerCase()} ~${hora(S.enc.chega)}</p>` : ''}` : `<div class="cab"><b>${p.nome}</b><button type="button" class="x" data-pop="fecha" aria-label="Fechar">×</button></div>
      <button type="button" class="prim larga" data-pop="repor" ${!S.estoque[id] || S.prat[id] >= PRAT || J.tarefa ? 'disabled' : ''}>Repor prateleira <small>${S.estoque[id] ? 'tem ' + S.estoque[id] + ' no depósito' : 'depósito vazio'}</small></button>
      <div class="lin"><span>Preço</span><span class="pm"><button type="button" data-pop="p-" aria-label="baixar">−</button><b class="num">${S.preco[id]}</b><button type="button" data-pop="p+" aria-label="subir">+</button></span><small class="${etq}">${etq}</small></div>
      <div class="lin"><span>Encomenda urgente</span><button type="button" data-pop="enc" ${S.enc || S.caixa < un * 6 ? 'disabled' : ''}>6 por <b class="num">${un * 6}</b></button></div>
      <div class="lin"><span>Placa na calçada <small>${(S.promos || []).length}/2</small></span><button type="button" data-pop="placa" aria-pressed="${emPromo(id)}" ${!emPromo(id) && (S.promos || []).length >= 2 ? 'disabled' : ''}>${emPromo(id) ? 'Tirar' : 'Pôr'}</button></div>
      ${S.enc ? `<p class="mini">Seu Damião traz ${S.enc.qtd} de ${PROD[S.enc.id].nome.toLowerCase()} ~${hora(S.enc.chega)}</p>` : ''}`;
    if (h !== ultimoPop) { pop.innerHTML = h; ultimoPop = h; }
    pop.hidden = false; pedeFolha();
  }
  faixa.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || !S) return;
    if (b.id === 'bVolta') { if (J.tarefa && J.tarefa.etapa !== 'volta') { if (J.leva) { S.estoque[J.leva] += J.tarefa.qtd || 0; } voltaCaixa(); } return; }
    aberto = aberto === b.dataset.id ? null : b.dataset.id; ultimaFaixa = ''; desenhaFaixa();
  });
  pop.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const id = aberto, a = b.dataset.pop;
    if (a === 'fecha') aberto = null;
    else if (a === 'repor') { repor(id); aberto = null; }
    else if (a === 'p-' || a === 'p+') { const n = S.preco[id] + (a === 'p+' ? 1 : -1); if (n >= 1 && n <= PROD[id].justo * 2) S.preco[id] = n; }
    else if (a === 'enc') { const tot = (custo(id) + 2) * 6; S.caixa -= tot; S.st.compras += tot; S.enc = { id, qtd: 6, chega: S.min + 75 }; recado('Seu Damião', `Anotado! 6 de ${PROD[id].nome.toLowerCase()}, chego lá pelas ${hora(S.enc.chega)}.`); }
    else if (a === 'placa') { S.promos = S.promos || []; if (emPromo(id)) S.promos = S.promos.filter(x => x !== id); else if (S.promos.length < 2) { S.promos.push(id); SOM.fx('repor'); recado('Placa', `Cavalete na calçada: ${PROD[id].nome.toLowerCase()} 1 conto mais barato. Quem passa vê e entra.`); } }
    ultimaFaixa = ''; desenhaFaixa(); hud();
  });

  // ===== imprevistos =====
  let evento = null;
  const EVENTOS = [
    { t: 'Zefa pergunta se pode deixar uma encomenda pra filha pegar mais tarde.', ops: [['Pode deixar', () => mudaFama(3)], ['Hoje não dá', () => mudaFama(-1)]] },
    { t: 'Seu Damião passou com café em promoção: 5 pacotes por 35 contos.', ops: [['Compro', () => { if (S.caixa >= 35) { S.caixa -= 35; S.st.compras += 35; S.estoque.cafe = Math.min(dep(), S.estoque.cafe + 5); } }], ['Hoje não', () => {}]] },
    { t: 'Um menino pergunta se dá pra trocar 50 centavos por uma bala.', ops: [['Dá a bala', () => mudaFama(1)], ['Não tem bala de 50', () => {}]] },
    { t: 'A geladeira deu um estalo e parou de gelar. Refrigerante quente ninguém quer.', ops: [['Chama o técnico (25 contos)', () => { S.caixa -= 25; S.st.compras += 25; }], ['Baixa o preço do refri', () => { S.preco.refri = Math.max(1, S.preco.refri - 3); }]] },
    { t: 'Acabaram as moedas de 1 na gaveta.', ops: [['Corre na padaria pra trocar', () => { J.espera = 4; }], ['Arredonda o troco pra cima', () => { S.caixa -= 6; mudaFama(1); }]] }
  ];
  function abreEvento() {
    const e = pick(EVENTOS); evento = e;
    const p = $('#evento'); p.textContent = '';
    p.append(el('b', null, 'Imprevisto'), el('p', null, e.t));
    const r = el('div', 'ops');
    e.ops.forEach(([txt, f]) => { const b = el('button', null, txt); b.type = 'button'; b.onclick = () => { f(); evento = null; p.hidden = true; hud(); }; r.append(b); });
    p.append(r); p.hidden = false; r.querySelector('button').focus();
  }

  // ===== momentos do expediente: 3 por dia, com entrada memorável =====
  // cada momento chega andando, toca a entrada (tela treme, rosto 3D grande num canto, letreiro com a piada, som),
  // vira um sinal em cima da pessoa e um balão com 2 ou 3 escolhas. O relógio para só durante a entrada.
  const PONTO = { calcada: [[47 + FX, 20]], porta: [[47 + FX, 20], [43.5 + FX, 21]], balcao: [[47 + FX, 20], [42.5 + FX, 20], [38.5 + FX, 23.5 + FY]] };
  const vendeDireto = (id, n, v) => {
    let r = n; const p = Math.min(r, S.prat[id] || 0); S.prat[id] -= p; r -= p; S.estoque[id] = Math.max(0, (S.estoque[id] || 0) - r);
    S.caixa += v; S.st.receita += v; S.st.vendas[id] = (S.st.vendas[id] || 0) + n; S.st.lucro[id] = (S.st.lucro[id] || 0) + v - n * custo(id);
    S.recHora[clamp(Math.floor(S.min / 60) - 6, 0, 13)] += v;
  };
  const temQtd = id => (S.prat[id] || 0) + (S.estoque[id] || 0);
  const MOMS = {
    pechincha: {
      onde: 'balcao', humor: 'desconfiado', tremida: 1, som: 'moedaRoda', cor: '#f2c230', jogada: 'negocio',
      titulos: ['FAZ POR DEZ QUE EU LEVO!', 'ME FAZ UM PREÇO CAMARADA?', 'SOU FREGUÊS ANTIGO, VISSE?'],
      quem: () => ({ nome: 'Pirangueiro', spec: TIPO_SPEC.pirangueiro }),
      prepara(m) {
        const ids = naLoja().filter(id => temQtd(id) >= 3); if (!ids.length) return false;
        m.p = pick(ids); m.n = Math.min(4, temQtd(m.p)); m.cheio = m.n * precoEf(m.p); m.oferta = Math.max(m.n, Math.round(m.cheio * 0.7)); m.meio = Math.round((m.cheio + m.oferta) / 2);
        return true;
      },
      texto: m => `Quer levar <b>${m.n} ${esc(PROD[m.p].nome.toLowerCase())}</b> de uma vez. Preço cheio: <b class="num">${m.cheio}</b>. Ele oferece <b class="num">${m.oferta}</b>.`,
      ops: m => [
        [`Fechado · ${m.oferta}`, () => { vendeDireto(m.p, m.n, m.oferta); mudaFama(2); return ['Oxe, você é dos meus! Vou contar pra rua toda.', `+${m.oferta} contos`, 'bom']; }],
        [`Meio a meio · ${m.meio}`, () => { if (Math.random() < 0.65) { vendeDireto(m.p, m.n, m.meio); mudaFama(1); return ['Tá bom, tá bom. Negócio é negócio.', `+${m.meio} contos`, 'bom']; } return ['Meio a meio? Vou ali nos Parceiros.', 'foi embora', 'mau']; }],
        ['Aqui não tem desconto', () => { if (Math.random() < 0.35) { vendeDireto(m.p, m.n, m.cheio); return ['Arre, que dono duro! Levo assim mesmo.', `+${m.cheio} contos`, 'bom']; } mudaFama(-1); return ['Então fica com teu preço, visse!', 'saiu resmungando', 'mau']; }]
      ],
      some: () => ['Demorou! Vou ali nos Parceiros.', 'desistiu', 'mau']
    },
    cobrar: {
      onde: 'calcada', humor: 'amarelo', tremida: 2, som: 'assobio', cor: '#e86a92', jogada: 'dilema',
      titulos: ['OXE, NEM TE VI AÍ!', 'EU IA PASSAR AQUI AMANHÃ!', 'QUE SOL, NÉ? TCHAU!'],
      quem: m => { const f = Object.values(FIXOS).find(x => x.nome === m.dev.nome); return { nome: m.dev.nome, spec: f ? f.spec : specAleatorio() }; },
      prepara(m) { const d = S.caderno.filter(x => !x.pago && x.valor >= 3); if (!d.length) return false; m.dev = pick(d); return true; },
      texto: m => `<b>${esc(m.dev.nome)}</b> está passando na calçada fingindo que não vê a loja. Deve <b class="num">${m.dev.valor}</b> contos no caderninho.`,
      ops: m => [
        ['Chamar e cobrar tudo', () => { mudaFama(-2); if (Math.random() < m.dev.conf) { const v = m.dev.valor; S.caixa += v; S.st.receita += v; m.dev.pago = true; S.caderno = S.caderno.filter(x => !x.pago); return ['Tá aqui, tá aqui. Não precisava gritar!', `+${v} contos`, 'bom']; } return ['Sexta-feira sem falta, palavra!', 'ficou pra sexta', 'mau']; }],
        ['Cobrar a metade', () => { const v = Math.ceil(m.dev.valor / 2); if (Math.random() < m.dev.conf + 0.2) { S.caixa += v; S.st.receita += v; m.dev.valor -= v; return ['A metade eu tenho. Toma.', `+${v} contos`, 'bom']; } return ['Hoje não tenho nem a metade, visse?', 'nada', 'mau']; }],
        ['Deixa pra lá', () => { mudaFama(2); return ['Deus lhe pague! Você é gente boa.', '+2 de fama', 'bom']; }]
      ],
      some: () => ['(passou direto, assobiando)', 'escapou', 'mau']
    },
    ponta: {
      onde: 'porta', humor: 'pisca', tremida: 1, som: 'carrinho', cor: '#3f8f73',
      titulos: ['O EXPOSITOR CHEGOU, VISSE?', 'PONTA DE GÔNDOLA É OURO!'],
      quem: () => ({ nome: 'Seu Damião', spec: DAMIAO }),
      prepara(m) { const l = naLoja().filter(id => temQtd(id) > 0 && id !== S.hoje.ponta); if (l.length < 2) return false; m.ops3 = l.sort(() => Math.random() - 0.5).slice(0, 3); return true; },
      texto: () => 'Seu Damião trouxe um expositor na ponta da prateleira. O que for pra lá <b>vende o dobro</b> até fechar.',
      ops: m => m.ops3.map(id => [`${PROD[id].nome}`, () => { S.hoje.ponta = id; return [`${PROD[id].nome} na ponta! Vai sair que nem água.`, `${PROD[id].nome.toLowerCase()} vende o dobro`, 'bom']; }, id]),
      some: () => ['Levo o expositor de volta, então.', 'foi embora', 'mau']
    },
    favor: {
      onde: 'porta', humor: 'rindo', tremida: 1, som: 'campainha', cor: '#9cc7e8',
      titulos: ['VIZINHO, TEM UMA MOEDINHA AÍ?', 'ME SALVA, VIZINHO!'],
      quem: m => m.biu ? { nome: 'Seu Biu', spec: FIXOS.biu.spec } : { nome: 'Dona Socorro', spec: FIXOS.socorro.spec },
      prepara(m) { m.biu = Math.random() < 0.5; return true; },
      texto: m => m.biu ? '<b>Seu Biu</b> está sem gelo no bar e o freezer dele pifou. Quer <b>2 sacos de gelo</b> (6 contos seus).' : '<b>Dona Socorro</b> ficou sem moeda no Mercadinho Deus É Fiel. Quer <b>5 moedas de 1</b> da sua gaveta.',
      ops: m => [
        ['Ajudar o vizinho', () => { if (m.biu) { S.caixa -= 6; S.st.compras += 6; } else S.gaveta1 = Math.max(0, (S.gaveta1 || 0) - 5); mudaFama(3); S.hoje.vizinho = 1.1; return [m.biu ? 'Esse é dos bons! Vou mandar o povo do bar comprar aqui.' : 'Deus lhe pague, ' + filhoA() + '! Vou falar bem de você na missa.', 'vizinho manda freguês', 'bom']; }],
        ['Hoje não dá', () => { mudaFama(-1); S.hoje.vizinho = 0.95; return [m.biu ? 'Tá certo... (cara de quem vai contar no bar)' : 'Hum. Tá bom. (vai comentar na fila da missa)', 'fofoca na rua', 'mau']; }]
      ],
      some: () => ['Achei que ia me atender, vizinho!', 'foi embora', 'mau']
    },
    fornecedor: {
      onde: 'calcada', humor: 'empolgado', tremida: 1, som: 'buzina', cor: '#f07a2a',
      titulos: ['SÓ HOJE, SÓ PRA VOCÊ!', 'PROMOÇÃO QUE NUNCA SE VIU!'],
      quem: () => ({ nome: 'Seu Damião', spec: DAMIAO }),
      prepara(m) { const l = naLoja().filter(id => !PROD[id].perece && S.estoque[id] + S.prat[id] < dep() - 6); if (!l.length) return false; m.p = pick(l); m.v = Math.max(3, Math.round(custo(m.p) * 6 * 0.65)); return S.caixa >= m.v; },
      texto: m => `Seu Damião parou a caminhonete com <b>6 de ${esc(PROD[m.p].nome.toLowerCase())}</b> por <b class="num">${m.v}</b> contos (no atacado sai <b class="num">${custo(m.p) * 6}</b>).`,
      ops: m => [
        [`Compro · ${m.v}`, () => { S.caixa -= m.v; S.st.compras += m.v; S.estoque[m.p] += 6; SOM.fx('repor'); return ['Negócio fechado! Deixo no depósito.', `+6 ${PROD[m.p].nome.toLowerCase()}`, 'bom']; }, m.p],
        ['Hoje não', () => ['Tá certo. Amanhã tem mais!', 'seguiu viagem', 'neutro']]
      ],
      some: () => ['Não posso esperar, tenho mais entrega!', 'seguiu viagem', 'neutro']
    },
    problema: {
      onde: 'balcao', humor: 'bravo', tremida: 3, som: 'batida', cor: '#c8322b',
      titulos: ['VENCEU ONTEM, MEU PATRÃO!', 'ISSO AQUI TÁ ESTRAGADO!'],
      quem: () => ({ nome: 'Freguês bravo', spec: specAleatorio() }),
      prepara(m) { const l = naLoja().filter(id => temQtd(id) > 0); if (!l.length) return false; m.p = pick(l); return true; },
      texto: m => `Comprou <b>${esc(PROD[m.p].nome.toLowerCase())}</b> ontem e diz que veio vencido. Está bufando no balcão.`,
      ops: m => [
        ['Troca o produto', () => { vendeDireto(m.p, 1, 0); mudaFama(2); return ['Agora sim! Assim que se trata freguês.', '+2 de fama', 'bom']; }],
        [`Devolve o dinheiro · ${precoEf(m.p)}`, () => { S.caixa -= precoEf(m.p); S.st.receita -= precoEf(m.p); mudaFama(1); return ['Certo. Pelo menos é honesto.', `−${precoEf(m.p)} contos`, 'neutro']; }],
        ['Oferece uma bala', () => { if (Math.random() < 0.4) { mudaFama(1); return ['Hahaha! Bala de menta? Tá perdoado.', 'riu', 'bom']; } mudaFama(-4); return ['UMA BALA?! Nunca mais piso aqui!', '−4 de fama', 'mau']; }]
      ],
      some: () => ['Ninguém me atende! Vou postar no grupo da rua!', '−3 de fama', 'mau'], someEf: () => mudaFama(-3)
    },
    chuva: {
      onde: 'calcada', humor: 'sombrinha', tremida: 3, som: 'trovao', cor: '#5a7fd0', jogada: 'corrida', corrida: true,
      titulos: ['LÁ VEM O TORÓ!', 'A SOMBRINHA VIROU!', 'CORRE, QUE É ÁGUA DE BALDE!'],
      quem: () => ({ nome: 'Passante', spec: specAleatorio() }),
      prepara() { return !S.hoje.chove; },
      texto: m => `<b>Uma nuvem preta chegou do mar!</b> Clique no que está na calçada para recolher antes do toró.`,
      ops: () => [],
      some: () => ['(choveu)', 'choveu', 'neutro']
    },
    encomenda: {
      onde: 'balcao', humor: 'rindo', tremida: 2, som: 'zabumba', cor: '#e86a92', jogada: 'prazo',
      titulos: ['VAI TER FESTA LÁ EM CASA!', 'É O ANIVERSÁRIO DE PAINHO!', 'O CHÁ DE BEBÊ É HOJE, MENINA!'],
      quem: () => ({ nome: 'Zefa', spec: FIXOS.zefa.spec }),
      prepara(m) {
        if (S.encZ || S.min > 11 * 60) return false;
        const ids = naLoja().filter(id => temQtd(id) >= 2); if (ids.length < 3) return false;
        const k = S.dia >= 8 ? 4 : 3;
        m.itens = ids.sort(() => Math.random() - 0.5).slice(0, k).map(id => [id, Math.min(temQtd(id), 1 + Math.floor(Math.random() * 3))]);
        m.total = m.itens.reduce((a, [id, q]) => a + q * precoEf(id), 0); m.agrado = Math.max(3, Math.round(m.total * 0.15));
        return true;
      },
      texto: m => `Zefa vai dar uma festa e deixa a lista: ${m.itens.map(([id, q]) => `<b>${q} ${esc(PROD[id].nome.toLowerCase())}</b>`).join(', ')}. Busca às <b>16h</b>, paga <b class="num">${m.total}</b> e mais <b class="num">${m.agrado}</b> de agrado.`,
      ops: m => [
        ['Aceito! Fica pronto às 16h', () => { S.encZ = { estado: 'aceito', itens: m.itens, pegos: {}, sacola: 'nada', total: m.total, agrado: m.agrado, hora: 16 * 60 }; desenhaEnc(); return ['Ai, que alívio! Volto às quatro, visse?', 'encomenda até as 16h', 'bom']; }],
        ['Hoje não dá, Zefa', () => { mudaFama(-1); return ['Hum. Vou ver com Dona Socorro, então.', 'foi pra Socorro', 'mau']; }]
      ],
      some: () => ['Ninguém me atende? Vou na Socorro!', 'foi embora', 'mau']
    }
  };
  let moAtivo = null, moEntrando = false;
  // os 4 primeiros momentos (doc, 2026-12-09): cada um é um tipo de jogada diferente, então os 3 do dia nunca se repetem.
  // Ponta, favor, fornecedor e problema ficam no código para depois.
  const MOM_ATIVOS = ['cobrar', 'pechincha', 'chuva', 'encomenda'];
  const TUTO_MOM = { 1: ['pechincha', 'encomenda'], 2: ['encomenda', 'pechincha'], 3: ['cobrar', 'chuva', 'pechincha'] };
  function sorteiaMomentos() {
    const n = S.dia <= 3 ? 1 : 3, cl = S.hoje.clima, folChuva = cartaEf('clima', '') === 'chuva';
    const podeChuva = cl === 'nublado' || cl === 'chuva' || folChuva;
    let ids = TUTO_MOM[S.dia] ? TUTO_MOM[S.dia].slice() : MOM_ATIVOS.slice().sort(() => Math.random() - 0.5);
    if (!podeChuva) ids = ids.filter(k => k !== 'chuva');
    const vistos = new Set(); ids = ids.filter(k => { const j = MOMS[k].jogada; if (vistos.has(j)) return false; vistos.add(j); return true; });
    const hs = n === 1 ? [11.5] : [12, 15, 17.3];
    let slot = 0;
    S.mom = ids.map(id => {
      let t;
      if (id === 'encomenda') t = rnd(7.3, 10.2) * 60;
      else if (id === 'chuva' && (cl === 'chuva' || folChuva)) t = (S.chuvaHora ? S.chuvaHora / 60 - 0.3 : rnd(9, 11));
      else t = (hs[Math.min(slot++, hs.length - 1)] + rnd(-0.5, 0.5)) * 60;
      return { id, t, feito: false };
    }).sort((x, y) => x.t - y.t);
    if (S.mom.some(m => m.id === 'chuva')) { const m = S.mom.find(m => m.id === 'chuva'); if (folChuva) S.hoje.chove = false; if (S.chuvaHora) S.chuvaHora = m.t + 50; }
    S.momN = n; S.momOntem = [];
  }
  function tickMomentos() {
    if (!S.mom || moAtivo || moEntrando || S.min > 18.8 * 60 || caixaDe && caixaDe.etapa !== 'paga' || $('#palco .faixa-pico')) return;   // uma faixa por vez
    const feitos = S.mom.filter(m => m.feito && m.ok).length; if (feitos >= (S.momN || 3)) return;
    const m = S.mom.find(x => !x.feito && S.min >= x.t); if (!m) return;
    m.feito = true;
    const def = MOMS[m.id], dado = { id: m.id };
    if (!def.prepara(dado)) { const prox = S.mom.find(x => !x.feito); if (prox) prox.t = Math.min(prox.t, S.min + 30); return; }
    m.ok = true; S.momOntem.push(m.id);
    const q = def.quem(dado), lado = Math.random() < 0.5;
    const e = { id: ++seq, passante: true, mo: dado, nome: q.nome, spec: q.spec, x: 47 + FX, y: lado ? -6 : 58 + FY, dir: lado ? '+y' : '-y', path: PONTO[def.onde].map(p => p.slice()), cesta: [], log: [] };
    dado.e = e; dado.def = def; dado.ate = S.min + 140; passantes.push(e); moAtivo = dado;
  }
  // chamado pelo tick dos passantes quando a pessoa do momento chega
  function moChegou(e) {
    const m = e.mo; if (m.chegou) return; m.chegou = true;
    e.dir = m.def.onde === 'balcao' ? '+y' : '-x';
    entradaMomento(m);
  }
  function moSai(m, r) {
    const e = m.e;
    if (r) { diz(e, r[0], 3.2); flutua(e, r[1], r[2] === 'mau' ? 'mau' : r[2] === 'bom' ? 'bom' : 'neutro'); somResultado(r[2]); }
    e.path = [[47 + FX, 20], [47 + FX, e.y < 20 ? -8 : 60 + FY]]; e.mo = null; e.moFim = true;
    if (m.dec) { m.dec.remove(); m.dec = null; } if (m.veu) { m.veu.remove(); m.veu = null; } if (decidindo === m) { decidindo = null; document.body.classList.remove('decidindo'); } if (m.sinal) { m.sinal.remove(); m.sinal = null; }
    if (m.corre) for (const it of m.corre.itens) if (it.n) { it.n.remove(); it.n = null; }
    moAtivo = null; hud(); desenhaFaixa();
  }
  function tickMomentoAtivo(dt) {
    const m = moAtivo; if (!m || !m.chegou || moEntrando) return;
    if (m.corre) { tickCorrida(m, dt); return; }
    if (S.min >= m.ate) { if (m.def.someEf) m.def.someEf(); moSai(m, m.def.some(m)); }
  }
  // o balão de decisão em cima da pessoa
  function abreDecisao(m) {
    if (m.dec) return;
    if (m.def.corrida) return iniciaCorrida(m);
    const d = el('div', 'mo-dec'); d.style.setProperty('--c', m.def.cor);
    d.innerHTML = `${CEL.on() && m.e && m.e.spec ? `<img class="mo-med" src="${framesRosto(m.e.spec)[2]}" alt="">` : ''}<p class="mo-dt">${m.def.texto(m)}</p><div class="mo-ops">${m.def.ops(m).map(([t, , ic], i) => `<button type="button" data-mo="${i}">${ic ? `<img src="${icoP(ic)}" alt="">` : ''}${esc(t)}</button>`).join('')}</div>`;
    d.onclick = ev => { const b = ev.target.closest('[data-mo]'); if (!b || moAtivo !== m) return; ev.stopPropagation(); const op = m.def.ops(m)[+b.dataset.mo]; moSai(m, op[1]()); };
    camadaUI.append(d); m.dec = d;
    // uma coisa por vez: enquanto a decisão está aberta o relógio para e o resto escurece
    const v = el('div', 'mo-veu'); v.setAttribute('aria-hidden', 'true'); camadaUI.append(v); m.veu = v;
    d.insertAdjacentHTML('afterbegin', '<small class="mo-pausa">O relógio parou: decida com calma</small>');
    decidindo = m; document.body.classList.add('decidindo');
  }
  function posMomento(PW, PH) {
    const m = moAtivo; if (!m || !m.e) return;
    if (m.corre) for (const q of m.corre.itens) if (q.n) { const [sx, sy] = tela(q.x, q.y, q.tipo === 'placa' ? 11 : 3); q.n.style.left = sx / cv.width * PW + 'px'; q.n.style.top = sy / cv.height * PH + 'px'; }
    const e = m.e, vis = e.vx != null;
    for (const [k, dz] of [['sinal', 22], ['dec', 23]]) {
      const n = m[k]; if (!n) continue;
      if (!vis) { n.style.left = '-999px'; continue; }
      const [sx, sy] = tela(e.vx, e.vy, dz); n.style.left = sx / cv.width * PW + 'px'; n.style.top = sy / cv.height * PH + 'px';
    }
  }
  // ===== a entrada: tremida, rosto, letreiro, som, e o rosto voa até a pessoa =====
  // som em três camadas (gravadas no Magnific): pancada de entrada, vinheta do momento quando a faixa abre, reação da pessoa
  const SOM_MO = { cobrar: ['cobrar', 'vcobrar'], pechincha: ['pech', 'vpech'], chuva: ['chuva', 'vchuva'], encomenda: ['festa', 'vfesta'] };
  function somEntrada(m) {
    const par = SOM_MO[m.id]; SOM.abafa(2700, 0.18);
    if (!par) { SOM.fx(m.def.som); return; }
    SOM.amostra('entra', { vol: 0.55, reserva: 'batida' });
    SOM.amostra(par[0], { vol: 0.95, atraso: 0.38, reserva: m.def.som });
    SOM.amostra(par[1], { vol: 0.9, atraso: 0.95 });
  }
  const somResultado = tom => { if (tom === 'bom') { if (!SOM.amostra('bom', { vol: 0.8 })) SOM.fx('compra'); } else if (tom === 'mau') { if (!SOM.amostra('mau', { vol: 0.8 })) SOM.fx('reclama'); } else SOM.fx('nota'); };
  const FRAMES = {};
  function framesRosto(spec) {
    const k = JSON.stringify(spec); if (FRAMES[k]) return FRAMES[k];
    // só cabeça e ombros (o retrato vem de corpo inteiro), em resolução alta para ocupar meia tela
    const corta = c => { const h = Math.round(c.height * 0.5), o = document.createElement('canvas'); o.width = c.width; o.height = h; o.getContext('2d').drawImage(c, 0, 0); return o.toDataURL(); };
    const out = [-0.55, -0.25, 0, 0.25, 0.55].map(d => { const c = T3D.ok && T3D.retrato(k, () => G3.partes(spec), YAW['+y'] + d, 40, 0.12); return c ? corta(c) : retratoURL(spec, '+y', 12); });
    return (FRAMES[k] = out);
  }
  function entradaMomento(m) {
    const def = m.def, e = m.e, calmo = reduz || OPC.calmo;
    moEntrando = true;
    const fr = framesRosto(e.spec), titulo = pick(def.titulos);
    const [ex, ey] = noTela(e), q = $('#palco').getBoundingClientRect();
    const canto = (ex - q.left < q.width / 2 ? 'd' : 'e') + (ey - q.top < q.height / 2 ? 'b' : 'c');
    const o = el('div', `mo-entra h-${def.humor} c-${canto}${calmo ? ' calmo' : ''}`); o.style.setProperty('--c', def.cor);
    o.innerHTML = `<div class="mo-vinheta"></div><div class="mo-flash"></div><div class="mo-rosto"><img src="${fr[2]}" alt=""></div>
      <div class="mo-letreiro" role="status" aria-label="${esc(titulo)}"><span>${[...titulo].map((ch, i) => `<i style="--i:${i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</i>`).join('')}</span></div>
      <small class="mo-pula">clique para pular</small>`;
    $('#palco').append(o);
    if (!calmo) bate($('#palco'), 'mo-treme' + def.tremida);
    somEntrada(m); setTimeout(() => diz(e, titulo.charAt(0) + titulo.slice(1).toLowerCase(), 2.6), 400);
    if (!calmo) bate(quadro, 'mo-punch');
    // o rosto vira de um lado para o outro (quadros 3D renderizados em ângulos diferentes)
    const img = o.querySelector('.mo-rosto img'), seqF = { amarelo: [2, 3, 4, 4, 4, 3, 2], desconfiado: [2, 1, 0, 1, 2, 3, 2], pisca: [2, 3, 2, 1, 2], empolgado: [1, 3, 1, 3, 2], bravo: [2, 1, 2, 3, 2, 1, 2], rindo: [2, 1, 3, 1, 3, 2], sombrinha: [0, 4, 0, 4, 2] }[def.humor] || [2];
    let fi = 0; const giro = calmo ? null : setInterval(() => { img.src = fr[seqF[fi++ % seqF.length]]; }, 190);
    let acabou = false;
    const fim = () => {
      if (acabou) return; acabou = true; clearInterval(giro); clearTimeout(t1); clearTimeout(t2);
      o.remove(); moEntrando = false;
      const s = el('button', 'mo-sinal', '!'); s.type = 'button'; s.style.setProperty('--c', def.cor); s.setAttribute('aria-label', 'Momento: ' + titulo);
      s.onclick = () => abreDecisao(m); camadaUI.append(s); m.sinal = s; abreDecisao(m);
    };
    // volta: o rosto encolhe e voa até a pessoa na cena
    const t1 = setTimeout(() => {
      const r = o.querySelector('.mo-rosto'), rr = r.getBoundingClientRect(), [nx, ny] = noTela(e);
      r.style.transition = calmo ? 'opacity .3s' : 'transform .4s cubic-bezier(.6,-0.2,.8,.4), opacity .4s';
      r.style.transform = calmo ? '' : `translate(${nx - (rr.left + rr.width / 2)}px, ${ny - (rr.top + rr.height / 2)}px) scale(.08)`; r.style.opacity = '0';
      o.querySelector('.mo-letreiro').classList.add('sai'); if (!SOM.amostra('voa', { vol: 0.8 })) SOM.fx('whoosh');
    }, 1800);
    const t2 = setTimeout(fim, 2250);
    o.onclick = fim;
  }


  // ===== chuva de repente: corrida de 10 s para recolher o que está na calçada =====
  const ICO_REC = {
    placa: '<svg viewBox="0 0 24 24"><path d="M7 21l4-17h2l4 17M8.5 15h7" fill="none" stroke="#3a2a1a" stroke-width="2.2" stroke-linecap="round"/><rect x="7.5" y="5" width="9" height="8" rx="1" fill="#2f4a3a"/></svg>',
    toldo: '<svg viewBox="0 0 24 24"><path d="M3 6h18l-2 6H5z" fill="#e86a92"/><path d="M5 12a2 2 0 0 0 4 0a2 2 0 0 0 4 0a2 2 0 0 0 4 0a2 2 0 0 0 2-1" fill="#e86a92" stroke="#b8406a" stroke-width="1"/><path d="M6 6v-2M18 6v-2" stroke="#555" stroke-width="2"/></svg>',
    cadeira: '<svg viewBox="0 0 24 24"><path d="M7 3h10v8H7zM6 11h12l-1 3H7zM8 14l-1 7M16 14l1 7" fill="#f2f2ec" stroke="#2a6fb0" stroke-width="2" stroke-linejoin="round"/></svg>'
  };
  function iniciaCorrida(m) {
    const P = L.porta, it = [];
    it.push({ tipo: 'toldo', nome: 'toldo', x: P[0] + 2.5, y: P[1] - 4 });
    (S.promos || []).forEach((id, i) => it.push({ tipo: 'placa', nome: 'placa de ' + PROD[id].nome.toLowerCase(), promo: id, x: 46.5 + FX, y: i ? 38 + FY : 28 }));
    it.push({ tipo: 'cadeira', nome: 'cadeiras de plástico', x: 45.5 + FX, y: P[1] - 8 });
    m.corre = { itens: it, t: 10, max: 10, fila: [] };
    const d = el('div', 'mo-dec mo-corre'); d.style.setProperty('--c', m.def.cor);
    d.innerHTML = `<p class="mo-dt">${m.def.texto(m)}</p><div class="mo-barra"><i></i></div><p class="mo-cont"><b class="num">0/${it.length}</b> recolhidos</p>`;
    camadaUI.append(d); m.dec = d;
    for (const q of it) {
      const n = el('button', 'mo-pega'); n.type = 'button'; n.innerHTML = ICO_REC[q.tipo]; n.setAttribute('aria-label', 'Recolher ' + q.nome);
      n.onclick = ev => { ev.stopPropagation(); vaiRecolher(m, q); };
      camadaUI.append(n); q.n = n;
    }
    SOM.trilha('corrida', 10);
    if (!dicaVista.chuva) { dicaVista.chuva = true; recado('Mainha', 'Clique no toldo, nas placas e nas cadeiras. Você corre lá fora e guarda tudo, um de cada vez.'); }
  }
  function vaiRecolher(m, q) {
    if (moAtivo !== m || q.ok || q.vai) return;
    q.vai = true; if (q.n) q.n.classList.add('indo');
    const t = J.tarefa;
    if (t && t.etapa === 'recolher') { t.fila.push(q); return; }
    if (t && t.etapa !== 'volta' && !t.livre) { if (J.leva && t.qtd) S.estoque[J.leva] += t.qtd; if (t.enc) { devolveSacola(S.encZ); S.encZ.sacola = 'nada'; desenhaEnc(true); } }
    J.tarefa = { etapa: 'recolher', m, q, fila: [] }; J.local = 'fora'; J.leva = null; J.path = caminhoFora(q); desenhaCaixa();
  }
  function caminhoFora(q) {
    const P = L.porta, alvo = [q.x - 1, q.y];
    if (J.x > 41.5 + FX) return [alvo];
    return rota([J.x, J.y], [P[0] - 3, P[1]]).concat([[P[0] + 2, P[1]], alvo]);
  }
  function chegouRecolher(t) {
    const m = t.m, q = t.q;
    if (moAtivo !== m || !m.corre) { voltaCaixa(); return; }
    q.ok = true; if (q.n) { q.n.remove(); q.n = null; } J.espera = 0.35; J.dir = '+x'; SOM.fx('repor'); flutua(J, q.nome + ' guardado', 'bom');
    const c = m.corre, feitos = c.itens.filter(x => x.ok).length;
    if (m.dec) m.dec.querySelector('.mo-cont b').textContent = feitos + '/' + c.itens.length;
    if (feitos === c.itens.length) { fimCorrida(m); return; }
    const prox = t.fila.shift(); if (prox) { t.q = prox; J.path = caminhoFora(prox); } else voltaCaixa();
  }
  function tickCorrida(m, dt) {
    const c = m.corre; if (c.fim) return;
    c.t -= dt; const b = m.dec && m.dec.querySelector('.mo-barra i'); if (b) b.style.width = clamp(c.t / c.max, 0, 1) * 100 + '%';
    if (c.t <= 0) fimCorrida(m);
  }
  function fimCorrida(m) {
    const c = m.corre; c.fim = true;
    const perdeu = c.itens.filter(q => !q.ok);
    S.hoje.chove = true; S.chuvaHora = null; SOM.paraTrilha(); SOM.fx('trovao');
    if (J.tarefa && J.tarefa.etapa === 'recolher') voltaCaixa();
    for (const q of perdeu) {
      if (q.tipo === 'placa') S.promos = (S.promos || []).filter(id => id !== q.promo);
      if (q.tipo === 'toldo') for (let k = 0; k < 2; k++) S.sal.suj.push({ id: ++S.sal.seq + 5000, x: rnd(34, 39), y: rnd(17, 23), v: 1, tipo: 'lama' });
    }
    let r;
    if (!perdeu.length) { mudaFama(2); r = ['Ufa! Guardou tudo antes do toró!', 'tudo guardado · +2 de fama', 'bom']; }
    else if (perdeu.length < c.itens.length) r = ['Molhou um pouquinho, mas salvou o grosso!', 'molhou: ' + perdeu.map(q => q.tipo === 'placa' ? 'placa' : q.nome).join(', '), 'neutro'];
    else { mudaFama(-1); r = ['Vixe, choveu em tudo!', 'molhou tudo', 'mau']; }
    if (perdeu.some(q => q.tipo === 'toldo')) setTimeout(() => recado('Painho', 'Sem o toldo, a chuva entrou e enlameou a entrada. Dá uma varrida.'), 1200);
    moSai(m, r);
  }

  // ===== encomenda de festa: a lista da Zefa, a sacola e a volta às 16h =====
  const encNota = el('div', 'enc-nota'); encNota.hidden = true; $('#palco').append(encNota); encNota.setAttribute('role', 'region'); encNota.setAttribute('aria-label', 'Encomenda da Zefa');
  let encK = '', encMin = false, encProntaVista = false;   // a nota recolhe num selo pequeno (e recolhe sozinha quando a sacola fica pronta)
  const hhmm = mm => `${Math.floor(mm / 60)}h${String(Math.floor(mm % 60)).padStart(2, '0')}`;
  function desenhaEnc(forca) {
    const z = S && S.encZ;
    if (!z || fase !== 'expediente' || z.estado === 'fim') { encNota.hidden = true; encK = ''; return; }
    const ocupado = J.tarefa && !(J.tarefa.livre && J.tarefa.etapa === 'livre' && !J.leva) && J.tarefa.etapa !== 'volta';
    const falta = Math.max(0, z.hora - S.min), urg = falta < 90;
    if (!z._visto) { z._visto = true; encMin = false; clearTimeout(desenhaEnc.t); desenhaEnc.t = setTimeout(() => { encMin = true; desenhaEnc(true); }, 6000); }   // abre na primeira vez e recolhe sozinha
    if (z.sacola === 'pronta' && !encProntaVista) { encProntaVista = true; encMin = true; }
    if (z.sacola !== 'pronta') encProntaVista = false;
    const k = [z.sacola, JSON.stringify(z.pegos), ocupado, urg, Math.floor(falta / 10), encMin].join('|');
    if (k === encK && !forca) return; encK = k;
    encNota.hidden = false; encNota.classList.toggle('urg', urg && z.sacola !== 'pronta'); encNota.classList.toggle('min', encMin);
    if (encMin) { encNota.innerHTML = `<button type="button" class="enc-chip" data-enc="abre" aria-expanded="false" aria-label="Encomenda da Zefa${z.sacola === 'pronta' ? ', sacola pronta' : falta > 0 ? `, faltam ${hhmm(falta)}` : ', chegando'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6z" fill="#e86a92" stroke="#10302b" stroke-width="2" stroke-linejoin="round"/><path d="M9 8a3 3 0 0 1 6 0" fill="none" stroke="#10302b" stroke-width="2"/></svg><b class="num">${z.sacola === 'pronta' ? '✓' : falta > 0 ? hhmm(falta) : 'já!'}</b></button>`; return; }
    const li = z.itens.map(([id, q]) => { const pg = z.pegos[id]; return `<li class="${pg == null ? '' : pg >= q ? 'ok' : 'falta'}"><img src="${icoP(id)}" alt=""><span>${q} ${esc(PROD[id].nome.toLowerCase())}</span><b>${pg == null ? '' : pg >= q ? '✓' : pg + '/' + q}</b></li>`; }).join('');
    const bt = z.sacola === 'pronta' ? `<p class="enc-ok">Sacola pronta! Zefa vem às 16h.</p>`
      : z.sacola === 'montando' ? `<p class="enc-ok">Montando a sacola…</p>`
      : `<button type="button" class="prim" data-enc="monta" ${ocupado ? 'disabled' : ''}>Montar a sacola</button>${ocupado ? '<small>Termine o que está fazendo primeiro.</small>' : ''}`;
    encNota.innerHTML = `<button type="button" class="enc-x" data-enc="fecha" aria-label="Recolher a encomenda">✕</button><p class="enc-k">Encomenda da Zefa</p><p class="enc-h">busca às <b class="num">16h</b> · ${falta > 0 ? `faltam <b class="num">${hhmm(falta)}</b>` : 'chegando!'}</p><ul>${li}</ul>
      <p class="enc-v">Paga <b class="num">${z.total}</b> + <b class="num">${z.agrado}</b> de agrado</p>${bt}`;
  }
  encNota.addEventListener('click', ev => {
    const t = ev.target.closest('[data-enc=fecha],[data-enc=abre]');
    if (t) { ev.stopPropagation(); encMin = t.dataset.enc === 'fecha'; return desenhaEnc(true); }
    const b = ev.target.closest('[data-enc=monta]'); const z = S && S.encZ; if (!b || !z || z.sacola !== 'nada' || fase !== 'expediente') return;
    if (J.tarefa && !(J.tarefa.livre && J.tarefa.etapa === 'livre') && J.tarefa.etapa !== 'volta') return;
    z.sacola = 'montando'; J.tarefa = { etapa: 'sacola', ids: z.itens.map(i => i[0]), k: 0, enc: true }; J.local = 'fora'; J.leva = 'sacola';
    J.path = rota([J.x, J.y], pertoProd(J.tarefa.ids[0])); SOM.fx('clique'); desenhaCaixa(); desenhaFaixa(); desenhaEnc(true);
  });
  function tickEnc() {
    const z = S.encZ; if (!z || z.estado !== 'aceito' || z.veio || S.min < z.hora - 8) return;
    z.veio = true;
    const lado = Math.random() < 0.5, e = { id: ++seq, passante: true, nome: 'Zefa', spec: FIXOS.zefa.spec, encZ: true, x: 47 + FX, y: lado ? -6 : 58 + FY, dir: lado ? '+y' : '-y', path: PONTO.balcao.map(p => p.slice()), cesta: [], log: [] };
    passantes.push(e); setTimeout(() => diz(e, 'Cheguei! Cadê minha encomenda?', 2.6), 400);
  }
  function resolveEnc(e) {
    const z = S.encZ; if (!z) return; e.dir = '+y';
    if (z.sacola === 'montando' && J.tarefa && J.tarefa.enc) voltaCaixa();
    if (z.sacola !== 'pronta') { devolveSacola(z); z.estado = 'fim'; mudaFama(-3); diz(e, 'Oxe! Nem montou? E a festa, criatura?', 3.4); flutua(e, '−3 de fama', 'mau'); somResultado('mau'); desenhaEnc(true); return; }
    let v = 0, tudo = true, k = 0;
    for (const [id, q] of z.itens) {
      const n = Math.min(q, z.pegos[id] || 0); if (n < q) tudo = false;
      const val = n * precoEf(id); v += val;
      if (n) { S.st.vendas[id] = (S.st.vendas[id] || 0) + n; S.st.lucro[id] = (S.st.lucro[id] || 0) + val - n * custo(id); }
      const txt = n ? `${n} ${PROD[id].nome.toLowerCase()}${n < q ? ` (faltou ${q - n})` : ' ✓'}` : `${PROD[id].nome.toLowerCase()}: faltou!`;
      setTimeout(() => { diz(e, txt, 0.9); SOM.fx(n ? 'nota' : 'reclama'); }, 300 + k++ * 850);
    }
    const ag = tudo ? z.agrado : 0, tot = v + ag;
    S.caixa += tot; S.st.receita += tot; S.recHora[clamp(Math.floor(S.min / 60) - 6, 0, 13)] += tot; S.st.festa = { ok: tudo, valor: tot };
    if (tudo) mudaFama(2);
    setTimeout(() => { diz(e, tudo ? 'Tudinho! Toma, e mais um agrado pra você.' : 'Faltou coisa, visse? Pago só o que veio.', 3.2); flutua(e, `+${tot} contos${tudo ? ' · +2 de fama' : ''}`, tudo ? 'bom' : 'neutro'); somResultado(tudo ? 'bom' : 'mau'); if (tudo && !OPC.calmo) chuvaMoedas(e, 6); hud(); }, 300 + k * 850);
    z.estado = 'fim'; desenhaEnc(true);
  }
  // ===== cuidar do salão: Capricho, sujeira, produto fora do lugar, freguês perdido =====
  // Quanto mais gente entra, mais a loja desarruma. Cada coisa vira um sinal na cena; você vai lá resolver.
  // Capricho (0 a 100) multiplica o movimento: 100 = +15%, 0 = −20%.
  const SUJ = { areia: ['#fff4cf', '#b0813a'], casca: ['#7cc04a', '#7a5230'], copo: ['#ffffff', '#e0684f'], lama: ['#8a6a48', '#6b4f33'], refri: ['#8a2a1e', '#5e1a12'], poeira: ['#b9ab94', '#9a8c74'] };
  let salaoUI = {};
  const capricho = () => S.sal ? S.sal.cap : 85;
  const efeitoCap = () => 0.8 + capricho() / 100 * 0.35;
  function novoSalao() { S.sal = { cap: 88, suj: [], fora: [], seq: 0 }; for (const k in salaoUI) salaoUI[k].remove(); salaoUI = {}; }
  const chaoLivre = () => {
    for (let k = 0; k < 20; k++) {
      const x = rnd(10, 37 + FX), y = rnd(8, 36 + FY);
      if (x > 28 + FX && y > 26 + FY && y < 31 + FY) continue;   // balcão
      if (S.sal.suj.concat(S.sal.fora).some(q => Math.hypot(q.x - x, q.y - y) < 4)) continue;
      return [x, y];
    }
    return null;
  };
  // um freguês passou: às vezes deixa sujeira ou larga um produto fora do lugar
  function desarruma(c) {
    if (!S.sal || fase !== 'expediente' || ehBarraca() && Math.random() < 0.3) return;
    const pSuj = (S.hoje.chove ? 0.2 : 0.08) * (ehBarraca() ? 1.6 : 1);
    if (S.sal.suj.length < 5 && Math.random() < pSuj) {
      const p = chaoLivre(), idS = S.sal.seq + 1;
      if (p && !dicaVista.suj) { dicaVista.suj = true; if (!ensina('suj', () => salaoUI['s' + idS], 'Sujaram o chão!', `${CEL.on() ? 'Toque' : 'Clique'} na mancha para ir varrer. Loja suja baixa o Capricho e espanta freguês.`)) recado('Painho', 'Sujaram o chão! Loja suja baixa o Capricho, e Capricho baixo espanta freguês. Clique na mancha para ir varrer.'); }
      if (p) S.sal.suj.push({ id: ++S.sal.seq, x: p[0], y: p[1], v: 1, tipo: ehBarraca() ? pick(['areia', 'areia', 'casca', 'copo']) : S.hoje.chove ? 'lama' : pick(['poeira', 'poeira', 'refri']) });
    }
    if (S.dia >= 2 && S.sal.fora.length < 2 && Math.random() < 0.05) {
      const ids = naLoja().filter(id => (S.prat[id] || 0) > 1); const p = chaoLivre();
      if (ids.length && p) { const id = pick(ids); S.prat[id]--; S.sal.fora.push({ id: ++S.sal.seq, prod: id, x: p[0], y: p[1] }); desenhaFaixa(); }
    }
  }
  function tickSalao(dt) {
    if (!S.sal) return;
    const vazias = naLoja().filter(id => !(S.prat[id] || 0)).length;
    const alvo = clamp(100 - S.sal.suj.reduce((a, q) => a + 9 * q.v, 0) - S.sal.fora.length * 7 - vazias * 4, 0, 100);
    S.sal.cap += (alvo - S.sal.cap) * Math.min(1, dt * 0.08);
  }
  // marcadores na cena (HTML por cima do canvas)
  function posSalao(PW, PH) {
    const vivos = new Set();
    const mk = (k, cls, html, x, y, z, onclick) => {
      vivos.add(k);
      let n = salaoUI[k];
      if (!n) { n = el('button', cls); n.type = 'button'; n.innerHTML = html; n.onclick = onclick; camadaUI.append(n); salaoUI[k] = n; }
      if (vista !== 'dentro') { n.style.left = '-999px'; return n; }
      const [sx, sy] = tela(x, y, z); n.style.left = sx / cv.width * PW + 'px'; n.style.top = sy / cv.height * PH + 'px';
      return n;
    };
    if (S && S.sal && fase === 'expediente') {
      for (const q of S.sal.suj) {
        const [c1, c2] = SUJ[q.tipo] || SUJ.poeira;
        const n = mk('s' + q.id, 'sal-suj', '<i class="sal-mancha"></i><i class="sal-vas" aria-hidden="true"></i>', q.x, q.y, 2, () => vaiVarrer(q));
        n.style.setProperty('--c1', c1); n.style.setProperty('--c2', c2); n.style.setProperty('--v', q.v);
        n.setAttribute('aria-label', 'Sujeira no chão: varrer'); n.classList.toggle('varrendo', !!(J.tarefa && J.tarefa.suj === q && J.tarefa.etapa === 'varrendo'));
      }
      for (const q of S.sal.fora) mk('f' + q.id, 'sal-fora', `<img src="${icoP(q.prod)}" alt=""><b>?</b>`, q.x, q.y, 3, () => vaiArrumar(q)).setAttribute('aria-label', PROD[q.prod].nome + ' fora do lugar: levar de volta');
      for (const c of clientes) if (c.estado === 'perdido' && c.vx != null) mk('p' + c.id, 'sal-perdido', '?', c.vx, c.vy, 22, () => vaiAjudar(c)).setAttribute('aria-label', 'Freguês perdido: ajudar');
    }
    for (const k in salaoUI) if (!vivos.has(k)) { salaoUI[k].remove(); delete salaoUI[k]; }
  }
  const saiDoCaixa = () => { if (J.tarefa && J.tarefa.etapa !== 'volta' && !(J.tarefa.livre && J.tarefa.etapa === 'livre' && !J.leva)) return false; J.local = 'fora'; J.leva = null; return true; };
  function vaiVarrer(q) {
    const t = J.tarefa;
    if (t && t.suj && (t.etapa === 'varrendo' || t.etapa === 'aVarrer')) {
      if (t.suj === q) { if (t.etapa === 'varrendo' && !varreuArrasto) esfrega(q, 0.26); varreuArrasto = false; return; }   // cada clique é uma vassourada
      J.tarefa = { etapa: 'aVarrer', suj: q, livre: t.livre }; J.path = rota([J.x, J.y], [q.x + 1.5, q.y + 1.5]); return;   // trocou de mancha
    }
    if (fase !== 'expediente' || !saiDoCaixa()) { if (fase === 'expediente') recado('Calma', 'Termine o que está fazendo antes.'); return; }
    J.tarefa = { etapa: 'aVarrer', suj: q }; J.path = rota([J.x, J.y], [q.x + 1.5, q.y + 1.5]); desenhaCaixa();
  }
  function vaiArrumar(q) {
    if (fase !== 'expediente' || !saiDoCaixa()) return;
    J.tarefa = { etapa: 'aPegar', fora: q }; J.path = rota([J.x, J.y], [q.x + 1, q.y + 1]); desenhaCaixa();
  }
  function vaiAjudar(c) {
    if (fase !== 'expediente' || c.ajuda || !saiDoCaixa()) return;
    c.ajuda = true; J.tarefa = { etapa: 'aAjudar', c }; J.path = rota([J.x, J.y], [c.x + 2, c.y]); desenhaCaixa();
  }
  // chamado pelo passo do jogador: true se a tarefa era do salão
  function passoSalao(t) {
    if (t.etapa === 'recolher') { chegouRecolher(t); return true; }
    if (t.etapa === 'aVarrer') {
      if (!S.sal.suj.includes(t.suj)) { voltaCaixa(); return true; }
      t.etapa = 'varrendo'; J.dir = '-x'; esfrega(t.suj, 0.2); if (!dicaVista.varrer) { dicaVista.varrer = true; const sq = t.suj; if (!ensina('varrer', () => salaoUI['s' + sq.id], 'Vassourada!', CEL.on() ? 'Toque várias vezes na mancha, ou passe o dedo por cima, até o chão ficar limpo.' : 'Clique várias vezes na mancha (ou arraste o mouse por cima, ou segure espaço) até o chão ficar limpo.', 'Mainha')) recado('Mainha', 'Clique na sujeira para dar vassouradas (ou arraste o mouse por cima, ou segure espaço) até o chão ficar limpo.'); } return true;
    }
    if (t.etapa === 'varrendo') { if (!S.sal.suj.includes(t.suj)) fimTarefa(); return true; }
    if (t.etapa === 'aPegar') {
      const q = t.fora; S.sal.fora = S.sal.fora.filter(x => x !== q); J.leva = q.prod; J.espera = 0.5; t.etapa = 'devolver'; t.prod = q.prod;
      J.path = rota([J.x, J.y], pertoProd(q.prod)); return true;
    }
    if (t.etapa === 'devolver') {
      if ((S.prat[t.prod] || 0) < PRAT) S.prat[t.prod]++; else S.estoque[t.prod]++;
      SOM.fx('repor'); flutua(J, PROD[t.prod].nome.toLowerCase() + ' no lugar', 'bom'); J.leva = null; J.espera = 0.5; desenhaFaixa(); voltaCaixa(); return true;
    }
    if (t.etapa === 'aAjudar') {
      const c = t.c;
      if (!clientes.includes(c) || c.estado !== 'perdido') { fimTarefa(); return true; }
      J.dir = '-x'; const extra = naLoja().filter(id => (S.prat[id] || 0) > 0 && !c.cesta.includes(id) && !(c.lista || []).includes(id));
      if (c.lista && c.lista.length) diz(J, 'Fica bem ali, ó! Na prateleira do canto.', 2.4);
      if (extra.length && Math.random() < 0.7) { const id = pick(extra); c.lista = (c.lista || []).concat(id); setTimeout(() => diz(c, `Oxe, e ${PROD[id].nome.toLowerCase()} também! Bem lembrado.`, 3), 900); flutua(c, 'indicou ' + PROD[id].nome.toLowerCase(), 'bom'); }
      else setTimeout(() => diz(c, 'Achei! Obrigado, viu?', 2.5), 900);
      mudaFama(1); c.estado = 'pegando'; c.espera = 0.6; J.espera = 0.8; fimTarefa(); return true;
    }
    return false;
  }
  // varrer: arrastar o mouse por cima da sujeira (ou segurar espaço), com o boneco do lado
  let varreBtn = false, ultVarre = null, varreuArrasto = false, arrastou = 0;
  function esfrega(q, k) {
    if (!q || !S.sal.suj.includes(q)) return;
    q.v = Math.max(0, q.v - k);
    if (Math.random() < 0.25) SOM.fx('nota');
    if (q.v <= 0) {
      S.sal.suj = S.sal.suj.filter(x => x !== q); S.st.varreu = (S.st.varreu || 0) + 1;
      SOM.fx('compra'); flutua(J, 'chão limpinho', 'bom'); J.espera = 0.3; fimTarefa();
    }
  }
  const pertoMancha = ev => { const t = J.tarefa, n = t && t.etapa === 'varrendo' && salaoUI['s' + t.suj.id]; if (!n) return false; const r = n.getBoundingClientRect(); return Math.hypot(ev.clientX - (r.left + r.width / 2), ev.clientY - (r.top + r.height / 2)) <= Math.max(90, r.width); };
  // apertar perto da mancha começa a varrer (e não gira a câmera)
  addEventListener('pointerdown', ev => { if (ev.button === 0 && pertoMancha(ev)) { varreBtn = true; arrastou = 0; varreuArrasto = false; ultVarre = null; if (!ev.target.closest('.sal-suj')) ev.stopPropagation(); ev.preventDefault(); } }, true);
  addEventListener('pointerup', () => { varreBtn = false; ultVarre = null; });
  addEventListener('pointermove', ev => {
    const t = J.tarefa; if (!t || t.etapa !== 'varrendo' || !varreBtn) return;
    // vale arrastar perto da mancha, não só em cima do botão
    if (!pertoMancha(ev)) { ultVarre = null; return; }
    const d = ultVarre ? Math.hypot(ev.clientX - ultVarre[0], ev.clientY - ultVarre[1]) : 0; ultVarre = [ev.clientX, ev.clientY];
    arrastou += d; if (arrastou > 25) varreuArrasto = true;
    esfrega(t.suj, Math.min(0.08, d * 0.004));
  });
  addEventListener('keydown', ev => {
    const t = J.tarefa; if (ev.key !== ' ' || !t || t.etapa !== 'varrendo') return;
    ev.preventDefault(); ev.stopImmediatePropagation(); esfrega(t.suj, 0.12);
  }, true);


  // ===== andar pelo teclado (opcional, em Configurações): WASD/setas, espaço varre, F pega/ajuda, R repõe =====
  // O mouse continua funcionando igual. Andar tira você do caixa; voltar para trás do balcão retoma a cobrança.
  const teclas = new Set();
  const DIRT = { w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1], a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0] };
  function fimTarefa() { if (J.tarefa && J.tarefa.livre) { J.tarefa = { etapa: 'livre', livre: true }; } else voltaCaixa(); }
  const mundosChao = () => Object.keys(W).filter(k => /^(base|balc|g\|)/.test(k)).map(k => W[k]);
  function livreEm(x, y) {
    const bx = ehBarraca() ? [5, 38.5 + FX, 5, 36.5 + FY] : [3, 40 + FX, 3, 38.5 + FY];
    if (x < bx[0] || x > bx[1] || y < bx[2] || y > bx[3]) return false;
    const ws = mundosChao();
    for (const [ox, oy] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) {
      const vx = Math.floor(x + ox), vy = Math.floor(y + oy);
      for (const w of ws) if (w.solid && (w.solid(vx, vy, 3) || w.solid(vx, vy, 6))) return false;
    }
    return true;
  }
  function dirTeclas() {
    let sx = 0, sy = 0; for (const k of teclas) if (DIRT[k]) { sx += DIRT[k][0]; sy += DIRT[k][1]; }
    if (!sx && !sy) return null;
    // a direção da tela vira direção do mundo (a câmera gira e é espelhada)
    const o = tela(J.x, J.y, 0), ex = tela(J.x + 1, J.y, 0), ey = tela(J.x, J.y + 1, 0);
    const a = ex[0] - o[0], b = ey[0] - o[0], c = ex[1] - o[1], d = ey[1] - o[1], det = a * d - b * c;
    if (Math.abs(det) < 1e-6) return null;
    let wx = (d * sx - b * sy) / det, wy = (-c * sx + a * sy) / det; const n = Math.hypot(wx, wy) || 1;
    return [wx / n, wy / n];
  }
  function passoLivre(t, dt, v) {
    if (!t.livre) return false;
    const d = dirTeclas();
    if (t.etapa === 'varrendo') { if (!d) return passoSalao(t) || true; t.etapa = 'livre'; }
    if (t.etapa !== 'livre') return false;
    J.andando = false;
    if (d) {
      const nx = J.x + d[0] * v * dt, ny = J.y + d[1] * v * dt;
      if (livreEm(nx, ny)) { J.x = nx; J.y = ny; } else if (livreEm(nx, J.y)) J.x = nx; else if (livreEm(J.x, ny)) J.y = ny;
      J.dir = Math.abs(d[0]) > Math.abs(d[1]) ? (d[0] > 0 ? '+x' : '-x') : (d[1] > 0 ? '+y' : '-y'); J.andando = true;
    } else if (!J.leva && Math.hypot(J.x - L.caixa[0], J.y - L.caixa[1]) < 1.6) {
      J.tarefa = null; J.local = 'caixa'; J.x = L.caixa[0]; J.y = L.caixa[1]; J.dir = L.olhaJ; desenhaCaixa(); desenhaFaixa(); SOM.fx('clique');
    }
    return true;
  }
  const perto = (lst, xy, r) => { let m = null, md = r; for (const q of lst) { const [x, y] = xy(q), dd = Math.hypot(x - J.x, y - J.y); if (dd < md) { md = dd; m = q; } } return m; };
  function soltaTeclado() {
    // começa a andar: sai do caixa (só se não estiver no meio de outra coisa)
    if (J.tarefa && !J.tarefa.livre && J.tarefa.etapa !== 'volta') return false;
    if (!J.tarefa || J.tarefa.etapa === 'volta') { J.tarefa = { etapa: 'livre', livre: true }; J.path = null; J.local = 'fora'; desenhaCaixa(); desenhaFaixa(); }
    return true;
  }
  function acaoF() {
    const t = J.tarefa; if (!t || !t.livre) return;
    if (J.leva && t.prod) {
      const [px, py] = pertoProd(t.prod);
      if (Math.hypot(px - J.x, py - J.y) < 4) { t.etapa = 'devolver'; passoSalao(t); J.tarefa = { etapa: 'livre', livre: true }; J.path = null; J.local = 'fora'; }
      else flutua(J, 'o lugar é na prateleira de ' + PROD[t.prod].nome.toLowerCase(), 'mau');
      return;
    }
    const c = perto(clientes.filter(c => c.estado === 'perdido' && !c.ajuda), c => [c.x, c.y], 3.5);
    if (c) { c.ajuda = true; const tt = { etapa: 'aAjudar', c, livre: true }; J.tarefa = tt; passoSalao(tt); return; }
    const q = perto(S.sal.fora, q => [q.x, q.y], 3);
    if (q) { S.sal.fora = S.sal.fora.filter(x => x !== q); J.leva = q.prod; J.tarefa = { etapa: 'livre', livre: true, prod: q.prod }; SOM.fx('clique'); flutua(J, 'leve para a prateleira', 'bom'); return; }
  }
  function acaoR() {
    const ids = naLoja().filter(id => S.prat[id] < PRAT && S.estoque[id] > 0);
    const id = perto(ids, id => pertoProd(id), 6);
    if (!id) { flutua(J, ids.length ? 'chegue perto da prateleira' : 'nada para repor', 'mau'); return; }
    J.tarefa = null; repor(id);
  }
  addEventListener('keydown', ev => {
    if (OPC.wasd === false || !S || fase !== 'expediente' || moEntrando) return;
    if (ev.target.closest && ev.target.closest('input,textarea,select') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = ev.key.toLowerCase();
    if (DIRT[k]) { if (soltaTeclado()) { teclas.add(k); ev.preventDefault(); } return; }
    const t = J.tarefa;
    if (k === ' ' && t && t.livre && !J.leva) {
      const q = perto(S.sal.suj, q => [q.x + 1, q.y + 1], 3);
      if (q) { ev.preventDefault(); ev.stopImmediatePropagation(); J.tarefa = { etapa: 'varrendo', suj: q, livre: true }; esfrega(q, 0.12); }
    } else if (k === 'f') { ev.preventDefault(); acaoF(); }
    else if (k === 'r' && t && t.livre && !J.leva) { ev.preventDefault(); acaoR(); }
  }, true);
  addEventListener('keyup', ev => teclas.delete(ev.key.toLowerCase()));
  addEventListener('blur', () => teclas.clear());
  // ===== HUD =====
  const efeitoFama = () => Math.round((0.7 + S.fama / 100 * 0.6 - 1) * 100);
  // ===== rodada 3: encomendas do dia, eras e o gancho do amanhã =====
  const ERAS = [
    { id: 'bodega', nome: 'Bodega', de: 0, libera: 'o começo de tudo' },
    { id: 'mercadinho', nome: 'Mercadinho', de: 1200, libera: 'andar de cima e o primeiro funcionário' },
    { id: 'emporio', nome: 'Empório', de: 4000, libera: 'segundo ponto e entregas próprias' },
    { id: 'rede', nome: 'Rede', de: 12000, libera: 'filiais, patrocínio e a fama da cidade' }
  ];
  const eraDe = v => ERAS.reduce((e, x) => v >= x.de ? x : e, ERAS[0]);
  function eraInfo() {
    const v = S.acum || 0, e = eraDe(v), i = ERAS.indexOf(e), prox = ERAS[i + 1];
    return { e, prox, v, frac: prox ? (v - e.de) / (prox.de - e.de) : 1 };
  }
  function desenhaEra() {
    const b = $('#hEra'); if (!b || !S) return;
    const { e, prox, v, frac } = eraInfo(), nome = ehBarraca() && e.id === 'bodega' ? 'Barraca' : e.nome;
    b.querySelector('.era-n').textContent = nome;
    b.querySelector('.era-p').textContent = prox ? prox.nome : 'Dono de Meia Cidade';
    b.querySelector('.era-b i').style.width = clamp(frac, 0, 1) * 100 + '%';
    b.title = prox ? `Faltam ${Math.max(0, Math.round(prox.de - v))} contos de vendas para virar ${prox.nome}. Libera: ${prox.libera}.` : 'Você chegou na última era.';
  }
  // encomendas: 3 metas pequenas por dia, com prêmio
  function sorteiaMetas() {
    const loja = naLoja(), top = loja.slice().sort((a, b) => ((S.ontem.vendas || {})[b] || 0) - ((S.ontem.vendas || {})[a] || 0));
    const dif = 1 + Math.min(1.5, (S.dia - 1) * 0.08);
    const pool = [
      () => { const id = pick(top.slice(0, 3)); if (!id) return { k: 'atende', n: 10, txt: 'Atender 10 fregueses', premio: 6 }; const n = Math.round(rnd(5, 8) * dif); return { k: 'vende', id, n, txt: `Vender ${n} ${PROD[id].nome.toLowerCase()}`, ico: id, premio: 8 }; },
      () => { const n = Math.round(4 * dif); return { k: 'primeira', n, txt: `${n} trocos de primeira`, premio: 6 }; },
      () => { const n = 3 + Math.floor(dif); return { k: 'combo', n, txt: `${n} trocos certos seguidos`, premio: 8 }; },
      () => { const n = Math.round(12 * dif); return { k: 'atende', n, txt: `Atender ${n} fregueses`, premio: 8 }; },
      () => ({ k: 'ninguem', n: 1, txt: 'Ninguém desistir na fila', premio: 10, fim: true }),
      () => { const n = Math.round(90 * dif / 10) * 10; return { k: 'receita', n, txt: `Vender ${n} contos no dia`, premio: 10 }; },
      () => ({ k: 'app', n: 1, txt: 'Entregar um pedido do iVexadin com 4 estrelas ou mais', premio: 8 })
    ];
    // no máximo uma encomenda de troco por dia (troco é 1 e 2 no pool)
    let ks = pool.map((f, i) => i).sort(() => Math.random() - 0.5); const trq = ks.filter(i => i === 1 || i === 2);
    ks = ks.filter(i => i !== 1 && i !== 2 || i === trq[0]).slice(0, 3);
    S.metas = S.dia === 1 ? [{ k: 'atende', n: 8, txt: 'Atender 8 fregueses', premio: 6 }, { k: 'primeira', n: 3, txt: '3 trocos de primeira', premio: 6 }, { k: 'ninguem', n: 1, txt: 'Ninguém desistir na fila', premio: 10, fim: true }].map(m => ({ ...m, feito: false })) : ks.map(i => ({ ...pool[i](), feito: false }));
    if (!S.pedidos || !S.pedidos.length) S.metas = S.metas.map(m => m.k === 'app' ? { k: 'elegante', n: 3, txt: '3 trocos elegantes', premio: 6, feito: false } : m);
  }
  function progresso(m) {
    const st = S.st;
    return m.k === 'vende' ? st.vendas[m.id] || 0 : m.k === 'primeira' ? st.primeira || 0 : m.k === 'combo' ? st.comboMax || 0 : m.k === 'atende' ? st.atendidos
      : m.k === 'receita' ? Math.round(st.receita) : m.k === 'app' ? st.app5 || 0 : m.k === 'elegante' ? st.elegante || 0 : m.k === 'ninguem' ? (st.demora ? 0 : 1) : 0;
  }
  let metasHtml = '';
  function confereMetas(fim) {
    if (!S || !S.metas) return;
    for (const m of S.metas) {
      if (m.feito || (m.fim && !fim) || (m.k === 'ninguem' && S.st.demora)) continue;
      if (progresso(m) >= m.n) {
        m.feito = true; S.caixa += m.premio; S.st.receita += m.premio; S.st.metas = (S.st.metas || 0) + 1;
        SOM.fx('compra');
        if (CEL.on()) pingMeta(`${m.txt}!`, m.premio);
        else { recado('Encomenda cumprida', `${m.txt}: +${m.premio} contos.`); if (!fim) { confete(J, 26); bate($('#metas'), 'festa'); } }
      }
    }
    desenhaMetas();
  }
  // celular: a conquista pinga no alto e as moedas voam até o dinheiro do HUD
  function pingMeta(txt, premio) {
    const p = el('div', 'ping-meta'); p.setAttribute('role', 'status'); p.innerHTML = `${esc(txt)} <b class="num">+${premio}</b>`; document.body.append(p);
    const alvo = $('#hCaixa'), ra = alvo.getBoundingClientRect();
    requestAnimationFrame(() => { p.classList.add('on'); const rp = p.getBoundingClientRect();
      if (!OPC.calmo) for (let k = 0; k < 6; k++) { const m = el('i', 'moeda-voa'); m.style.left = rp.left + rp.width / 2 + (k - 2.5) * 10 + 'px'; m.style.top = rp.top + rp.height / 2 + 'px';
        m.style.setProperty('--dx', ra.left + ra.width / 2 - (rp.left + rp.width / 2 + (k - 2.5) * 10) + 'px'); m.style.setProperty('--dy', ra.top + ra.height / 2 - (rp.top + rp.height / 2) + 'px'); m.style.animationDelay = 300 + k * 70 + 'ms';
        document.body.append(m); setTimeout(() => m.remove(), 1400 + k * 70); }
      setTimeout(() => { bate(alvo.closest('.g-grana') || alvo, 'festa'); }, 900); });
    setTimeout(() => { p.classList.remove('on'); setTimeout(() => p.remove(), 300); }, 2200);
  }
  function desenhaMetas() {
    const box = $('#metas'); if (!box) return;
    if (!S || !S.metas || fase !== 'expediente') { box.hidden = true; metasHtml = ''; return; }
    box.hidden = false;
    const h = `<h3>Encomendas do dia <small>${S.metas.filter(m => m.feito).length}/3</small></h3><ul>${S.metas.map(m => {
      const v = Math.min(m.n, progresso(m)), falhou = m.k === 'ninguem' && S.st.demora;
      return `<li class="${m.feito ? 'ok' : falhou ? 'x' : ''}"><span class="mt-t">${m.ico ? `<img src="${icoP(m.ico)}" alt="">` : ''}${esc(m.txt)}</span><span class="mt-p">${m.feito ? '✓' : falhou ? 'perdeu' : m.k === 'ninguem' ? 'até fechar' : v + '/' + m.n}</span><span class="mt-r">+${m.premio}</span>${m.k !== 'ninguem' && !m.feito ? `<i class="mt-b"><i style="width:${v / m.n * 100}%"></i></i>` : ''}</li>`;
    }).join('')}</ul>`;
    if (h !== metasHtml) { box.innerHTML = h; metasHtml = h; }
  }
  // o que vem amanhã, para a noite terminar com vontade de jogar
  function amanhaTxt() {
    const a = S.amanha || {}, l = [];
    if (a.festa) l.push(['festa', 'Festa na rua: vem mais gente.']);
    if (a.radio) l.push(['radio', 'Seu anúncio toca na rádio de manhã.']);
    if (a.atacarejo) l.push(['atac', 'Compra barata no atacarejo, mas abre mais tarde.']);
    if (a.conc) l.push(['conc', `Os Parceiros vão pôr ${PROD[a.conc].nome.toLowerCase()} em promoção.`]);
    if (a.chuva) l.push(['chuva', 'Pode chover.']);
    const d = diaSemana();
    if (d === 6) l.push(['conta', `Amanhã vence a conta de ${CONTA}.`]); else l.push(['conta', `Faltam ${6 - d} dia${6 - d > 1 ? 's' : ''} para a conta de ${CONTA}.`]);
    const maqs = Object.entries(MAQ).filter(([k]) => !S.up[k]).map(([k, m]) => [k, m.custo - S.caixa]).sort((x, y) => x[1] - y[1]);
    const perto = maqs.find(([, f]) => f > 0 && f <= 80);
    if (perto) l.push(['maq', `Faltam ${Math.round(perto[1])} contos para o ${MAQ[perto[0]].nome.toLowerCase()}.`]);
    else { const ja = maqs.find(([, f]) => f <= 0); if (ja) l.push(['maq', `Já dá para comprar o ${MAQ[ja[0]].nome.toLowerCase()}.`]); }
    const { prox, v } = eraInfo(); if (prox) l.push(['era', `Faltam ${Math.max(0, Math.round(prox.de - v))} contos de vendas para virar ${prox.nome}.`]);
    return l;
  }
  // ===== juice: número que rola, moedas que voam, confete, gaveta que bate =====
  let caixaVisto = null, rolaT = null;
  function rolaCaixa(alvo) {
    const el = $('#hCaixa');
    if (caixaVisto == null || fase !== 'expediente') { caixaVisto = alvo; el.textContent = alvo; return; }
    if (alvo === caixaVisto || rolaT) return;
    const de = caixaVisto, t0 = performance.now(), dur = 450, chip = el.closest('.chip');
    if (alvo > de && chip) { chip.classList.remove('pula'); void chip.offsetWidth; chip.classList.add('pula'); }
    const passo = t => { const k = Math.min(1, (t - t0) / dur), v = Math.round(de + (alvo - de) * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) rolaT = requestAnimationFrame(passo); else { rolaT = null; caixaVisto = alvo; if (Math.round(S.caixa) !== alvo) rolaCaixa(Math.round(S.caixa)); } };
    rolaT = requestAnimationFrame(passo);
  }
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const centro = el => { if (!el) return [innerWidth / 2, innerHeight / 2]; const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function noTela(e) { const q = cv.getBoundingClientRect(), [sx, sy] = tela(e.vx != null ? e.vx : e.x, e.vy != null ? e.vy : e.y, 14); return [q.left + sx / cv.width * q.width, q.top + sy / cv.height * q.height]; }
  // algo voa de um ponto a outro da página (moeda, nota, peça)
  function voa(de, para, html, atraso, cls) {
    if (reduz) return;
    const f = document.createElement('div'); f.className = 'voo ' + (cls || ''); f.innerHTML = html;
    f.style.left = de[0] + 'px'; f.style.top = de[1] + 'px'; document.body.append(f);
    const dx = para[0] - de[0], dy = para[1] - de[1];
    const a = f.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 60}px)) scale(1.15)`, opacity: 1, offset: 0.5 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)`, opacity: 0.9 }], { duration: 650, delay: atraso || 0, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both' });
    a.onfinish = () => f.remove();
  }
  function chuvaMoedas(e, n) { if (OPC.calmo) return; return chuvaMoedas0(e, n); }
  function chuvaMoedas0(e, n) {
    const de = noTela(e), para = centro($('#hCaixa'));
    for (let i = 0; i < Math.min(6, n); i++) voa([de[0] + rnd(-10, 10), de[1] + rnd(-6, 6)], para, '<i class="moeda"></i>', i * 70, 'm');
  }
  const CORES_CF = ['#e86a92', '#ffd23a', '#3f9a4c', '#2a6fb0', '#f07a2a', '#7fd3c3'];
  function confete(e, n) { if (OPC.calmo) return; return confete0(e, n); }
  const confeteEm = (x, y, n) => confete0({ __tela: [x, y] }, n || 22);
  function confete0(e, n) {
    if (reduz) return;
    const [x, y] = e.__tela || noTela(e);
    for (let i = 0; i < (n || 14); i++) {
      const c = document.createElement('i'); c.className = 'cf'; c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.background = pick(CORES_CF);
      document.body.append(c);
      const ang = rnd(-Math.PI * 0.95, -Math.PI * 0.05), v = rnd(40, 110);
      c.animate([{ transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * v}px, ${Math.sin(ang) * v + 70}px) rotate(${rnd(-540, 540)}deg)`, opacity: 0 }], { duration: rnd(700, 1100), easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }).onfinish = () => c.remove();
    }
  }
  function bate(el, cls) { if (!el || reduz || (OPC.calmo && cls === 'treme')) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function hud() {
    desenhaEnc(); pedeFolha();
    if (!S) return;
    $('#hDia').textContent = DIAS[diaSemana()].slice(0, 3);
    $('#hDiaN').textContent = S.data != null ? fmtData(S.data, true) : 'dia ' + S.dia;
    $('#hHora').textContent = fase === 'expediente' ? hora(S.min) : fase === 'preparo' ? '05:30' : '20:30';
    rolaCaixa(Math.round(S.caixa)); desenhaEra();
    $('#hFama').style.width = S.fama + '%';
    { const cp = Math.round(capricho()), ce = Math.round((efeitoCap() - 1) * 100); $('#hCap').style.width = cp + '%'; $('#hCapT').textContent = cp >= 85 ? 'caprichado' : cp >= 60 ? 'ajeitado' : cp >= 35 ? 'bagunçado' : 'um chiqueiro'; $('#hCapBox').title = `Capricho ${cp}: ${ce >= 0 ? '+' : ''}${ce}% de fregueses. Varra a sujeira, devolva produto fora do lugar e mantenha a prateleira cheia.`; $('#hCapBox').classList.toggle('baixo', cp < 50); }
    const ef = efeitoFama(); $('#hFamaT').textContent = ef ? (ef > 0 ? '+' : '') + ef + '%' : 'normal'; $('#hFamaBox').title = `Fama ${Math.round(S.fama)}: ${ef ? (ef > 0 ? '+' : '') + ef + '% de fregueses' : 'movimento normal'}`;
    const ap = aperreio(); $('#hAp').style.width = ap + '%';
    $('#hApT').textContent = ap < 35 ? 'tranquilo' : ap < 65 ? 'apertado' : 'aperreado'; $('#hApBox').title = `Aperreio: quanto falta para a conta de ${CONTA} no domingo`;
    const bp = $('#bPausa'); bp.classList.toggle('parado', pausado); bp.setAttribute('aria-label', pausado ? 'Continuar' : 'Pausar');
    $('#hVel').textContent = vel + 'x'; $('#bVel').setAttribute('aria-label', 'Velocidade ' + vel + 'x');
    // celular: um botão só de velocidade e a barra que mudou aparecendo por 3 s embaixo do HUD
    { const b = $('#bVelC'); b.hidden = fase !== 'expediente' || !CEL.on(); b.classList.toggle('parado', pausado); b.textContent = pausado ? '⏸' : '▶ ' + vel + 'x'; b.setAttribute('aria-label', pausado ? 'Parado. Toque para continuar' : `Velocidade ${vel}x. Toque para mudar`); }
    if (CEL.on() && fase === 'expediente') {
      const ag = { Fama: Math.round(S.fama), Capricho: Math.round(capricho()), Aperreio: Math.round(aperreio()) }, an = hud.med;
      hud.med = ag;
      if (an) { const k = Object.keys(ag).find(x => Math.abs(ag[x] - an[x]) >= 3); if (k) mostraMed(k, ag[k]); }
    } else hud.med = null;
    $('#hClima').textContent = S.hoje && fase === 'expediente' ? ({ sol: 'sol', nublado: 'nublado', chuva: 'chuva' })[S.hoje.chove || (S.hoje.clima !== 'chuva') ? S.hoje.clima : 'nublado'] : '';
  }
  $('#bPausa').onclick = () => { pausado = !pausado; hud(); };
  { const b = el('button', 'num'); b.type = 'button'; b.id = 'bVelC'; b.hidden = true; $('.topbar .info').append(b);
    b.onclick = () => { if (pausado) { pausado = false; vel = 1; } else if (vel < 3) vel++; else pausado = true; hud(); }; }
  const hudMed = (() => { const d = el('div'); d.id = 'hudMed'; d.setAttribute('aria-live', 'polite'); document.body.append(d); return d; })();
  let medT = 0;
  function mostraMed(k, v) {
    const cls = { Fama: '', Capricho: 'cap', Aperreio: 'ap' }[k];
    hudMed.innerHTML = `<span>${k}</span><span class="meter ${cls}"><i style="width:${clamp(v, 0, 100)}%"></i></span><b>${Math.round(clamp(v, 0, 100))}</b>`;
    if (CEL.on()) {   // celular: logo abaixo do recado (ou do HUD), nunca por cima
      // v88: o recado mora embaixo (perto da gaveta); o medidor fica sempre logo abaixo do HUD, longe do troco
      const r = $('#recado'), rv = r && recAtivo && getComputedStyle(r).display !== 'none' ? r.getBoundingClientRect() : null;
      hudMed.style.top = ((rv && rv.height && rv.top < innerHeight / 2 ? rv.bottom : 52) + 10) + 'px';
    }
    hudMed.classList.add('on'); clearTimeout(medT); medT = setTimeout(() => hudMed.classList.remove('on'), 3000);
  }
  let menuJ = null, pausaAntes = false;
  function fechaMenuJ() { if (!menuJ) return; menuJ.remove(); menuJ = null; pausado = pausaAntes; hud(); }
  function abreMenuJ() {
    if (menuJ) return fechaMenuJ();
    pausaAntes = pausado; pausado = true; hud();
    const r = $('#bMenu').getBoundingClientRect(), jogando = S && fase !== 'inicio';
    menuJ = el('div'); menuJ.id = 'menuJ'; menuJ.setAttribute('role', 'dialog'); menuJ.setAttribute('aria-label', 'Opções');
    menuJ.style.top = r.bottom + 10 + 'px'; menuJ.style.right = Math.max(8, innerWidth - r.right - 8) + 'px';
    const so = SOM.estado(), ck = (k, on, t, sub) => `<label class="op"><input type="checkbox" data-op="${k}"${on ? ' checked' : ''}><span><b>${t}</b><small>${sub}</small></span></label>`;
    const sl = (k, v, t, on) => `<label class="vol"><span><b>${t}</b><em class="num" data-vv="${k}">${on ? Math.round(v * 100) + '%' : 'desligada'}</em></span><input type="range" min="0" max="100" step="5" value="${Math.round(v * 100)}" data-vol="${k}"${on ? '' : ' disabled'}></label>`;
    const lojaCel = CEL.on() && S && fase !== 'inicio' ? `<section class="mj-loja"><h5>A loja</h5>${[['Fama', S.fama, '', $('#hFamaT').textContent], ['Capricho', capricho(), 'cap', $('#hCapT').textContent], ['Aperreio', aperreio(), 'ap', $('#hApT').textContent]].map(([t, v, c, txt]) => `<div class="mj-med"><span><b>${t}</b><small>${esc(txt)}</small></span><span class="meter ${c}"><i style="width:${clamp(Math.round(v), 0, 100)}%"></i></span></div>`).join('')}
        ${fase === 'noite' ? '<button type="button" class="bt-sec" data-m="olha">Olhar a loja</button>' : ''}</section>` : '';
    // celular (Gustavo 11/12): o menu é só configuração; os medidores da loja e o "Excluir" saem daqui (excluir mora na tela de partidas)
    const cel = CEL.on();
    const lojaCelF = cel ? (S && fase === 'noite' ? '<section class="mj-loja"><button type="button" class="bt-sec" data-m="olha">Olhar a loja</button></section>' : '') : lojaCel;
    menuJ.innerHTML = `<header class="mj-h"><b class="mj-t">Configurações</b><button type="button" class="ic mini mj-x" data-m="fecha" aria-label="Fechar">✕</button></header>
      ${lojaCelF}<section><h5>Som</h5>${sl('mus', so.vm, 'Música', so.mus)}${sl('sfx', so.vf, 'Efeitos', so.sfx)}
        ${ck('fala', so.fala, 'Murmúrio nas falas', 'O blá-blá-blá baixinho quando alguém fala.')}</section>
      <section><h5>Jogo</h5>${ck('auto', OPC.auto, 'Troco automático', 'A gaveta separa o troco sozinha. Você só clica em Entregar.')}
        ${ck('visor', OPC.visor, 'Visor mostra o troco', 'Mesmo sem consertar a registradora.')}
        ${ck('pausaAba', OPC.pausaAba !== false, 'Pausar ao sair da aba', 'O dia para quando você vai em outra janela.')}
        ${ck('calmo', OPC.calmo, 'Menos movimento', 'Sem tremida de tela, confete e moedas voando.')}
        ${ck('dicas', OPC.dicas !== false, 'Setas de ajuda', 'As setas amarelas dos três primeiros dias.')}
        ${fase === 'expediente' || fase === 'noite' ? '<button type="button" class="bt-sec mj-tut" data-m="tut">Rever as dicas</button>' : ''}${FORM_URL ? '<button type="button" class="bt-sec mj-opina" data-m="opina">Dar opinião sobre o jogo</button>' : ''}
        ${cel ? '' : ck('wasd', OPC.wasd !== false, 'Andar pelo teclado', 'WASD ou setas andam. Espaço varre, F pega e ajuda, R repõe. Volte para trás do balcão para cobrar.')}</section>
      <hr><div class="mj-sair"><button type="button" class="prim" data-m="sair"${jogando ? '' : ' disabled'}>Sair</button>
        ${!cel && jogando && SLOT ? `<button type="button" class="mj-apaga" data-m="apaga">Excluir ${esc(JOG.nome || 'Cris')}</button>` : ''}</div>
      <small class="mj-n">${fase === 'expediente' ? 'O jogo salva sozinho. Saindo agora, você volta nesta mesma hora do dia.' : 'Fica salvo exatamente onde parou.'}</small>`;
    document.body.append(menuJ); menuJ.querySelector('input').focus();
    menuJ.oninput = ev => { const k = ev.target.dataset.vol; if (!k) return; SOM.volume(k, ev.target.value / 100); menuJ.querySelector(`[data-vv=${k}]`).textContent = ev.target.value + '%'; };
    menuJ.onchange = ev => {
      const k = ev.target.dataset.op; if (!k) return;
      if (k === 'fala') SOM.fala(ev.target.checked); else { OPC[k] = ev.target.checked; gravaOpc(); }
      if (k === 'calmo') document.documentElement.classList.toggle('calmo', !!OPC.calmo);
      if (S) desenhaCaixa();
    };
    menuJ.onclick = ev => {
      if (ev.target.closest('[data-m=sair]')) sairMenu();
      else if (ev.target.closest('[data-m=fecha]')) fechaMenuJ();
      else if (ev.target.closest('[data-m=tut]')) { fechaMenuJ(); META.ens = {}; META.ensDeNovo = true; gravaMeta(); recado('Painho', 'Combinado: eu volto a explicar cada coisa na hora em que ela acontecer.'); }
      else if (ev.target.closest('[data-m=opina]')) { fechaMenuJ(); abreForm('menu'); }
      else if (ev.target.closest('[data-m=olha]')) { fechaMenuJ(); olhaLoja(); }
      else if (ev.target.closest('[data-m=apaga]')) { const b = ev.target.closest('[data-m=apaga]'); b.outerHTML = `<span class="mj-conf"><small>Apagar ${esc(JOG.nome || 'Cris')} e a partida de vez?</small><button type="button" class="perigo" data-m="apagaJa">Apagar</button><button type="button" class="leve2" data-m="naoApaga">Não</button></span>`; }
      else if (ev.target.closest('[data-m=naoApaga]')) { fechaMenuJ(); abreMenuJ(); }
      else if (ev.target.closest('[data-m=apagaJa]')) { const id = SLOT; sairMenu(true); apaga(id); telaMenu(); }
    };
  }
  function sairMenu(semSalvar) {
    fechaMenuJ(); if (!semSalvar && (fase === 'noite' || fase === 'conta')) salva(); else if (!semSalvar && fase === 'expediente') salvaDia();
    clientes.concat(passantes).forEach(limpa); clientes = []; passantes = []; fila = []; fechaCaixa();
    if (S) S.promos = [];
    pausado = false; olhando = false; document.querySelectorAll('.volta-n').forEach(v => v.remove()); painel.hidden = false;
    fase = 'inicio'; desenhaCel(); telaMenu(); hud();
  }
  $('#bMenu').onclick = ev => { ev.stopPropagation(); abreMenuJ(); };
  document.documentElement.classList.toggle('calmo', !!OPC.calmo);
  // (Gustavo 11/12) no navegador do celular, o gesto de voltar não pode tirar ninguém do jogo:
  // guardamos uma entrada no histórico; voltar consome essa entrada, pausa o dia e o jogo continua onde estava
  let travaVolta = false;
  addEventListener('pointerdown', () => { if (S && fase !== 'inicio' && !travaVolta) { travaVolta = true; try { history.pushState({ vf: 1 }, ''); } catch (e) { } } }, true);
  addEventListener('popstate', () => {
    if (!travaVolta) return; travaVolta = false;
    if (fase === 'expediente' && !pausado) { pausado = true; hud(); }
    if (CEL.on() && fase === 'expediente') celToast('Jogo pausado. Toque em ▶ para seguir');
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && OPC.pausaAba !== false && fase === 'expediente' && !pausado) { pausado = true; hud(); } });
  document.addEventListener('pointerdown', ev => { if (menuJ && !menuJ.contains(ev.target) && !ev.target.closest('#bMenu')) fechaMenuJ(); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && menuJ) fechaMenuJ(); });
  // som: liga/desliga música e efeitos; clique e abas tocam um toque curtinho
  const somBt = () => { const e = SOM.estado(); $('#bMus').classList.toggle('off', !e.mus); $('#bSfx').classList.toggle('off', !e.sfx); $('#bMus').setAttribute('aria-label', e.mus ? 'Desligar música' : 'Ligar música'); const f = $('#somFlut'); if (f) { f.classList.toggle('off', !e.mus); f.setAttribute('aria-label', e.mus ? 'Desligar música' : 'Ligar música'); f.title = e.mus ? 'Desligar música' : 'Ligar música'; } $('#bSfx').setAttribute('aria-label', e.sfx ? 'Desligar efeitos' : 'Ligar efeitos'); };
  $('#bMus').onclick = () => { SOM.alterna('mus'); somBt(); };
  { const f = document.createElement('button'); f.type = 'button'; f.id = 'somFlut'; f.className = 'ic mini';
    f.innerHTML = $('#bMus').innerHTML; document.body.append(f);
    f.onclick = () => { SOM.alterna('mus'); somBt(); }; }
  $('#bSfx').onclick = () => { SOM.alterna('sfx'); somBt(); };
  somBt();
  document.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b || b.dataset.tr || b.id === 'bMus' || b.id === 'bSfx' || b.id === 'somFlut') return; SOM.fx(b.getAttribute('role') === 'tab' ? 'aba' : 'clique'); }, true);
  $('#bVel').onclick = () => { vel = vel === 1 ? 2 : vel === 2 ? 3 : 1; hud(); };
  $('#bVista').onclick = () => { vista = vista === 'fora' ? 'dentro' : 'fora'; aplicaVista(); };

  // ===== salvar a partida (neste navegador) =====
  // várias partidas salvas, cada uma numa gaveta própria
  const GAVETAS = 'vixe-faliu-partidas-v7';   // trocar a chave zera as partidas
  let SLOT = null;
  function todas() {
    let t = {};
    try { t = JSON.parse(localStorage.getItem(GAVETAS) || '{}') || {}; } catch (e) { t = {}; }
    try { localStorage.removeItem('vixe-faliu-partida-v6'); localStorage.removeItem('vixe-faliu-partidas-v6'); } catch (e) { }
    for (const k in t) if (!t[k] || t[k].v !== 7 || !t[k].S) delete t[k];
    return t;
  }
  function grava(t) { try { localStorage.setItem(GAVETAS, JSON.stringify(t)); } catch (e) { /* sem armazenamento: segue sem salvar */ } }
  function salva() { if (!SLOT || !S) return; const t = todas(); t[SLOT] = { v: 7, fase, S, JOG, HER, quando: Date.now() }; grava(t); }
  // (Gustavo 11/12) grava no meio do expediente: se o navegador cair ou você sair, volta na mesma hora do dia, pausado.
  // Fica de fora o que está em movimento (fregueses andando, quem está no caixa, o pedido do app tocando, um momento acontecendo).
  function salvaDia() {
    if (!SLOT || !S || fase !== 'expediente') return;
    try { const S2 = JSON.parse(JSON.stringify(S, (k, v) => k === 'ped' ? null : v)); const t = todas(); t[SLOT] = { v: 7, fase: 'expediente', S: S2, JOG, HER, quando: Date.now() }; grava(t); } catch (e) { console.error(e); }
  }
  setInterval(() => { if (fase === 'expediente' && !pausado) salvaDia(); }, 10000);
  addEventListener('pagehide', salvaDia);
  document.addEventListener('visibilitychange', () => { if (document.hidden) salvaDia(); });
  function apaga(id) { const t = todas(); delete t[id || SLOT]; grava(t); }
  function continua(d, id) {
    SLOT = id; usaNegocio(d.S.negocio || 'bodega');
    S = d.S; if (S.data == null) S.data = (S.dia || 1) - 1; if (!S.ini) S.ini = { mes: new Date().getMonth() }; Object.assign(JOG, d.JOG); HER = d.HER || []; invalidar(); preparaCanvas();
    if (d.fase === 'noite' && S.ontem && S.hist && S.hist.length) { fase = 'noite'; feitoCaderno = {}; avisos = []; abaNoite = 'dia'; bairroSel = null; S.compradas = S.compradas || []; desenhaNoite(); }
    else if (d.fase === 'expediente' && S.st && S.min != null) voltaDia();
    else { fase = 'preparo'; novoExpediente(); if (S.hoje && S.hoje.carta) desenhaPreparo(); else telaCartas(); }
    hud();
  }
  // volta no meio do dia: loja vazia, você atrás do balcão, relógio parado até tocar no ▶
  function voltaDia() {
    decidindo = null; document.body.classList.remove('decidindo'); filaRec.length = 0; aberto = null; moAtivo = null; moEntrando = false;
    compra = Object.fromEntries(ORDEM.map(k => [k, 0]));
    J.x = L.caixa[0]; J.y = L.caixa[1]; J.dir = L.olhaJ; J.tarefa = null; J.path = null; J.leva = null; J.local = 'caixa'; J.espera = 0;
    clientes.concat(passantes).forEach(limpa); clientes = []; passantes = []; fila = []; fechaCaixa();
    if (S.mom) S.mom.forEach(m => { if (m.feito && !m.ok) m.feito = true; });
    S.ped = null; montaEquipe();
    fecha(); document.body.classList.remove('sem-hud'); fase = 'expediente'; pausado = true;
    desenhaEnc(true); desenhaMetas(); desenhaCaixa(); desenhaFaixa(); hud();
    recado('Mainha', 'Voltamos de onde você parou. Toque em ▶ para seguir.');
  }
  // ===== painéis =====
  const painel = $('#painel');
  function abre(html, foco) {
    document.body.classList.remove('cel-mapa-cheio', 'sem-hud'); painel.classList.remove('nt'); painel.innerHTML = `<div class="cabe">${html}</div>`; painel.hidden = false; painel.scrollTop = 0;
    const f = painel.querySelector(foco || 'button.prim'); if (f) f.focus({ preventScroll: true });
    encaixa(); requestAnimationFrame(() => encaixa());
  }
  // tela sem rolagem: se o conteúdo do painel passa da altura, ele encolhe por inteiro (até 72%); abaixo disso ainda rola, como reserva
  function encaixa() {
    const c = painel.querySelector(':scope > .cabe'); if (!c || painel.hidden) return;
    c.style.zoom = ''; if (painel.classList.contains('nt')) return; const alt = painel.clientHeight, tot = painel.scrollHeight, h = c.scrollHeight;
    if (tot > alt + 2 && alt > 100) c.style.zoom = Math.max(0.72, (alt - (tot - h)) / h).toFixed(3);
  }
  addEventListener('resize', () => encaixa());
  const fecha = () => { (painel.hidden = true, document.body.classList.remove('cel-mapa-cheio')); };
  // ===== páginas: nada rola para baixo. Conteúdo mais alto que a tela vira páginas, trocadas por setas (ou rodinha / arrastar) =====
  // Quebra só entre blocos (cards), nunca no meio de um card que caiba inteiro. Pensado para virar "arrastar para o lado" no celular.
  const PAG = {};
  function blocosDe(el, alt) {
    if (el.offsetHeight * (+el.style.zoom || 1) <= alt || !el.children.length || el.classList.contains('pg-linha') || getComputedStyle(el).display === 'inline') return [el];
    const k = [...el.children].filter(c => c.offsetParent || getComputedStyle(c).position === 'fixed').flatMap(c => blocosDe(c, alt));
    if (k.length) k[0]._pai = el;   // a página começa no topo da caixa, não no primeiro filho
    return k;
  }
  const LINHAS = '.nm-grade,.alb-figs,.sab ul';
  // arrastar com o mouse rola a linha para o lado (no celular o dedo já faz isso)
  function arrastavel(l) {
    if (l._arr) return; l._arr = true; let x0 = null, s0 = 0, moveu = false;
    l.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse' || ev.button) return; x0 = ev.clientX; s0 = l.scrollLeft; moveu = false; });
    addEventListener('pointermove', ev => { if (x0 == null) return; const dx = ev.clientX - x0; if (!moveu && Math.abs(dx) < 6) return; moveu = true; l.classList.add('arrastando'); l.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { if (x0 == null) return; x0 = null; setTimeout(() => l.classList.remove('arrastando'), 0); });
    l.addEventListener('click', ev => { if (moveu) { ev.stopPropagation(); ev.preventDefault(); moveu = false; } }, true);
  }
  function paginador(box, nav, chave) {
    if (!box || !nav) return;
    box.style.clipPath = ''; box.querySelectorAll(':scope > .pg-fim').forEach(e => e.remove()); box.scrollTop = 0;
    const alt = box.clientHeight; if (alt < 60) return;
    for (const l of box.querySelectorAll(LINHAS)) { l.classList.add('pg-linha'); if (!l._mais) { l._mais = true; l.addEventListener('scroll', () => temMais(l), { passive: true }); } l.style.zoom = '';
      // a linha tenta caber no resto da primeira página (até 70%); se não der, ganha uma página só para ela
      let t0 = 0, e0 = l; while (e0 && e0 !== box) { t0 += e0.offsetTop; e0 = e0.offsetParent; }
      const h0 = l.offsetHeight, resto = alt - t0 - 8;
      if (h0 > resto && resto > 120 && resto / h0 >= 0.55) l.style.zoom = (resto / h0).toFixed(3);
      else if (h0 > alt - 8) l.style.zoom = Math.max(0.35, (alt - 8) / h0).toFixed(3);   // a linha nunca é cortada entre páginas
      arrastavel(l); temMais(l); }
    if (box.scrollHeight <= alt + 4) { nav.hidden = true; box.onwheel = null; return; }
    // offsetTop ignora animação de entrada; num elemento com zoom, offsetTop/offsetHeight vêm divididos pelo zoom
    const zm = e => +e.style.zoom || 1;
    const topo = el => { let y = 0, e = el; while (e && e !== box) { y += e.offsetTop * zm(e); e = e.offsetParent; } return e === box ? y : null; };
    const bl = [...box.children].flatMap(c => blocosDe(c, alt)).map(b => { const t = topo(b._pai || b); return t == null ? [0, 0] : [t, t + b.offsetHeight * zm(b)]; }).filter(([t, b]) => b > t).sort((a, b) => a[0] - b[0]);
    const ini = [0]; let st = 0;
    bl.forEach(([t, b], j) => {
      while (b - st > alt + 14) {
        let nv = t > st + 1 ? t : st + alt;
        // título pequeno não fica sozinho no pé da página: desce junto com o que vem depois
        for (let k = j - 1; k >= 0 && t > st + 1; k--) { const [t2, b2] = bl[k]; if (b2 - t2 > 90 || t2 <= st + 40 || nv - b2 > 40) break; nv = t2; }
        if (nv <= st) break; st = nv; ini.push(Math.floor(st));
      }
    });
    const n = ini.length; let i = Math.min(PAG[chave] || 0, n - 1);
    const fimH = box.scrollHeight; const esp = document.createElement('i'); esp.className = 'pg-fim'; esp.style.height = alt + 'px'; box.append(esp);
    const vai = k => {
      i = clamp(k, 0, n - 1); PAG[chave] = i;
      const fim = i < n - 1 ? ini[i + 1] : fimH, h = Math.min(alt, fim - ini[i]);
      box.scrollTop = ini[i]; box.style.clipPath = `inset(0 0 ${Math.max(0, alt - h)}px 0)`;
      nav.querySelector('[data-pg="-1"]').disabled = i === 0; nav.querySelector('[data-pg="1"]').disabled = i === n - 1;
      nav.querySelector('.pg-dots').innerHTML = ini.map((_, k2) => `<i class="${k2 === i ? 'on' : ''}"></i>`).join('');
      nav.querySelector('.pg-t').textContent = `página ${i + 1} de ${n}`;
    };
    nav.hidden = false;
    nav.innerHTML = `<button type="button" data-pg="-1" aria-label="Página anterior">‹</button><span class="pg-dots"></span><span class="pg-t sr"></span><button type="button" data-pg="1" aria-label="Próxima página">›</button>`;
    nav.onclick = ev => { const b = ev.target.closest('[data-pg]'); if (b) { ev.stopPropagation(); SOM.fx('clique'); vai(i + +b.dataset.pg); } };
    let ult = 0;
    box.onwheel = ev => { const l = ev.target.closest('.pg-linha'); if (l && l.scrollWidth > l.clientWidth + 2 && Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return; ev.preventDefault(); const t = performance.now(); if (Math.abs(ev.deltaY) < 8 || t - ult < 420) return; ult = t; vai(i + Math.sign(ev.deltaY)); };
    let x0 = null; box.onpointerdown = ev => { x0 = ev.clientX; }; box.onpointerup = ev => { if (x0 != null && Math.abs(ev.clientX - x0) > 60 && ev.pointerType !== 'mouse') vai(i + (ev.clientX < x0 ? 1 : -1)); x0 = null; };
    vai(i);
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // 1) criação do personagem: uma carta para Painho e Mainha + o boneco girando ao lado
  const SUG = {
    apelido: ['Caçula', 'Galego', 'Galega', 'Pequeno', 'Pequena', 'Doutor', 'Doutora', 'Bodegueiro', 'Bodegueira', 'Neném', 'Tico', 'Preta', 'Branquinho'],
    bairro: ['Tambaú', 'Cabo Branco', 'Manaíra', 'Bessa', 'Torre', 'Jaguaribe', 'Mangabeira', 'Bancários', 'Cruz das Armas', 'Varadouro', 'Miramar', 'Altiplano'],
    promessa: ['pagar o aluguel em dia', 'nunca deixar faltar pão', 'pôr nosso nome no letreiro', 'abrir uma barraca na orla', 'não vender fiado a Seu Biu', 'deixar a bodega arretada']
  };
  const ESTILOS = [['curto', 'Curto'], ['rabo', 'Rabo de cavalo'], ['longo', 'Longo'], ['coque', 'Coque'], ['cacheado', 'Cacheado'], ['blackpower', 'Black power'], ['chuquinhas', 'Chuquinhas'], ['trancas', 'Tranças'], ['careca', 'Careca'], ['bone', 'Boné'], ['chapeu', 'Chapéu de palha']];
  const ROSTOS = [['nada', 'Liso'], ['bigode', 'Bigode'], ['cavanhaque', 'Cavanhaque'], ['barba', 'Barba']];
  const ACES = [['nada', 'Nada'], ['oculos', 'Óculos'], ['escuros', 'Óculos escuros'], ['brinco', 'Brincos']];
  const ROUPAS_T = [['camisa', 'Camisa'], ['regata', 'Regata'], ['vestido', 'Vestido']];
  const PADROES = [['lisa', 'Lisa'], ['listra', 'Listrada'], ['pontos', 'Bolinha'], ['chita', 'Chita']];
  const PERNAS = [['bermuda', 'Bermuda'], ['calca', 'Calça'], ['saia', 'Saia']];
  const CORPOS = [['normal', 'Normal'], ['cheinho', 'Cheinho'], ['forte', 'Forte']];
  // filho vê peças masculinas e neutras, filha vê femininas e neutras; quem prefere não dizer ("a cria") vê tudo
  const SO_FILHO = new Set(['bigode', 'cavanhaque', 'barba', 'careca']), SO_FILHA = new Set(['chuquinhas', 'trancas', 'vestido', 'saia', 'brinco']);
  const SEXO_TXT = { filho: 'o filho', filha: 'a filha', cria: 'a cria' }, PROX_SEXO = { filho: 'filha', filha: 'cria', cria: 'filho' };
  const doSexo = L => L.filter(([k]) => JOG.sexo === 'filho' ? !SO_FILHA.has(k) : JOG.sexo === 'filha' ? !SO_FILHO.has(k) : true);
  function ajustaSexo() {   // troca o que ficou de fora pela primeira peça que vale
    for (const [k, L, nada] of [['estilo', ESTILOS], ['rosto', ROSTOS, 'nada'], ['aces', ACES, 'nada'], ['roupa', ROUPAS_T], ['perna', PERNAS]]) {
      const ok = doSexo(L); if (!ok.some(([v]) => v === JOG[k])) JOG[k] = nada || ok[0][0];
    }
  }
  let abaCria = 'cabelo', girar = 0, etapa = 1;
  const DIRS = ['+y', '+x', '-y', '-x'];
  // ===== criação em 4 etapas de tela cheia: carta, visual, tino, negócio =====
  const ILU = {};
  function ilustra(n) {   // a fachada e o corte de cada negócio, desenhados uma vez
    if (ILU[n]) return ILU[n];
    const guarda = NEG; CENA.setNeg(n); const w = CENA.fora(); if (!w.F) VF.faces(w);
    const r = VF.render(w, n === 'barraca' ? 2 : 3, n === 'barraca' ? 'tarde' : 'manha', 'pixel', true);
    const dentro = CENA.base({}); VF.faces(dentro); const r2 = VF.render(dentro, 1, 'meio', 'pixel', true);
    CENA.setNeg(guarda);
    const url = rr => { const c = document.createElement('canvas'); c.width = rr.W; c.height = rr.H; c.getContext('2d').putImageData(new ImageData(rr.data, rr.W, rr.H), 0, 0); return c.toDataURL(); };
    return (ILU[n] = { fora: url(r), dentro: url(r2) });
  }
  const PRAIA_H = [0.4, 0.6, 0.9, 1.2, 1.4, 1.5, 1.5, 1.4, 1.2, 1, 0.8, 0.5, 0.3, 0.2];
  const NEG_INFO = {
    bodega: {
      nome: 'Bodega', onde: 'Esquina de Tambaú',
      quem: 'Mainha', fala: 'Bodega é coisa de vizinho. Tu vai saber o nome de todo mundo, e quanto cada um te deve.',
      resumo: 'Uma porta aberta pra rua, prateleira de madeira e o caderninho no balcão. O bairro passa aqui todo dia e leva de três em três: pão de manhã, feijão no almoço, refri no fim da tarde.',
      ficha: [['Movimento', 4, 'gente o dia inteiro'], ['Lucro por venda', 2, 'margem curta, volume alto'], ['Depende do tempo', 1, 'chuva quase não atrapalha'], ['Fiado', 5, 'o caderninho manda'], ['Espaço pra crescer', 4, 'dá pra comprar a casa do lado']],
      freguesia: ['Vizinhos de toda manhã', 'Dona Socorro e o pão das seis', 'Seu Biu, que paga na sexta (talvez)'],
      perigo: 'Os Parceiros, a conveniência da outra esquina, baixam o preço sem avisar. E calote demais afunda o caixa.',
      clima: { sol: 83, nublado: 79, chuva: 65 }, risco: 'baixo', gente: 30, ticket: 1.5, curto: 'Gente o dia inteiro, margem curta, o caderninho manda.',
      traços: [['📒', 'Tem fiado', 'o vizinho pendura'], ['🌧️', 'Chuva quase não atrapalha', ''], ['🏪', 'Os Parceiros na outra esquina', 'baixam o preço sem avisar']],
      curva: CHEGADAS, cta: 'Abrir a bodega'
    },
    barraca: {
      nome: 'Barraca de coco', onde: 'Orla de Cabo Branco',
      quem: 'Painho', fala: 'Na praia o sol é teu sócio. Dia de sol tu enche o bolso. Dia de chuva tu conversa com o coqueiro.',
      resumo: 'Um deck de madeira na areia, isopor cheio de coco e cocada no tabuleiro. Quem compra é banhista e turista: paga bem, mas só aparece quando o tempo deixa.',
      ficha: [['Movimento', 3, 'pico no meio do dia'], ['Lucro por venda', 4, 'coco e espetinho rendem'], ['Depende do tempo', 3, 'sol enche; na chuva o povo se abriga na palha'], ['Fiado', 1, 'turista não pendura'], ['Espaço pra crescer', 2, 'cresce com máquinas e guarda-sóis']],
      freguesia: ['Banhistas e famílias na areia', 'Turistas saindo dos hotéis de Tambaú', 'Quem corre no calçadão de manhã'],
      perigo: 'A maré alta engole a faixa de areia por duas horas, dia de chuva vende metade de um dia de sol, e o gelo do isopor se paga todo dia.',
      clima: { sol: 110, nublado: 82, chuva: 47 }, risco: 'médio', gente: 28, ticket: 3, curto: 'Pico no meio do dia, lucro bom, o sol ajuda.',
      traços: [['💵', 'Sem fiado', 'turista paga na hora'], ['☂️', 'Chuva enche a palha', 'quem corre da chuva compra'], ['🌊', 'Maré alta corta 2 horas', '']],
      curva: PRAIA_H.map(v => v * 2.4), cta: 'Abrir a barraca'
    }
  };
  const PASSOS = ['A carta', 'O visual', 'O tino', 'O negócio'];
  // fundo ilustrado da criação (duas opções geradas no Magnific, em teste)
  const FUNDO = 'chita';
  let escolhaEl = null;
  function fechaEscolha() { if (escolhaEl) { escolhaEl.hidden = true; escolhaEl.onclick = escolhaEl.oninput = null; } document.body.classList.remove('com-escolha'); }
  // tela sem rolagem na criação: o miolo da etapa encolhe o que passar da altura (até 75%)
  function encaixaCria() {
    const c = escolhaEl && !escolhaEl.hidden && escolhaEl.querySelector(':scope > .et-corpo'); if (!c) return;
    c.style.zoom = ''; if (innerWidth < 901) return;
    const sobra = escolhaEl.scrollHeight - escolhaEl.clientHeight, h = c.offsetHeight;
    if (sobra > 2 && h > 100) c.style.zoom = Math.max(0.75, (h - sobra - 4) / h).toFixed(3);
  }
  addEventListener('resize', () => encaixaCria());
  function telaInicio() { etapa = 1; telaCria(); }
  function telaCria() {
    fase = 'inicio'; fecha();
    if (!escolhaEl) { escolhaEl = document.createElement('section'); escolhaEl.id = 'escolha'; escolhaEl.setAttribute('aria-label', 'Criação da partida'); document.body.append(escolhaEl); }
    JOG = { ...JOG0, ...JOG }; if (!TINOS[JOG.dom]) JOG.dom = 'prosa'; if (JOG.padrao === 'time') JOG.padrao = 'listra';
    const temSalvas = !HER.length && Object.keys(todas()).length > 0;
    const volta = etapa === 1 ? (temSalvas ? 'Partidas salvas' : '') : PASSOS[etapa - 2];
    const prox = etapa < 4 ? PASSOS[etapa] : '';
    const passos = `<ol class="et-passos">${PASSOS.map((n, i) => `<li class="${i + 1 === etapa ? 'on' : i + 1 < etapa ? 'feito' : ''}"><button type="button" data-ir="${i + 1}" ${i + 1 > etapa ? 'disabled' : ''}><b>${i + 1 < etapa ? '✓' : i + 1}</b><span>${n}</span></button></li>`).join('')}</ol>`;
    const corpo = [null, etapaCarta, etapaVisual, etapaTino, etapaNegocio][etapa]();
    if (CEL.on()) {
      // celular: barra fina (‹ voltar na borda, "Etapa n de 4" e quatro pontinhos no eixo), ação principal no rodapé
      const pontos = PASSOS.map((n, i) => `<i class="${i + 1 === etapa ? 'on' : i + 1 < etapa ? 'feito' : ''}" aria-hidden="true"></i>`).join('');
      const pe = etapa === 3 ? `<button type="button" class="prim et-go" data-nav="1">Escolher este tino</button>`
        : etapa === 4 ? `<button type="button" class="prim et-go" data-abre="${JOG.negocio === 'barraca' ? 'barraca' : 'bodega'}">${NEG_INFO[JOG.negocio === 'barraca' ? 'barraca' : 'bodega'].cta}</button>`
        : `<button type="button" class="prim et-go" data-nav="1">Próximo: ${prox.toLowerCase()} ›</button>`;
      escolhaEl.innerHTML = `<header class="et-top cel-top">${volta ? `<button type="button" class="es-volta" data-nav="-1" aria-label="Voltar: ${volta}">‹</button>` : '<span class="cel-vz"></span>'}
          <span class="cel-et"><small>Etapa ${etapa} de 4</small><span class="cel-pts">${pontos}</span></span><span class="cel-vz"></span></header>
        ${etapa === 1 ? '<button type="button" class="et-rapido cel-rapido" data-rapido="1">Início rápido ⚡</button>' : ''}
        <div class="et-corpo et-${etapa}">${corpo}</div>
        <footer class="et-pe">${pe}</footer>`;
    } else
    escolhaEl.innerHTML = `<header class="et-top">${volta ? `<button type="button" class="es-volta" data-nav="-1">‹ ${volta}</button>` : '<span></span>'}${passos}<small class="et-n">Etapa ${etapa} de 4</small></header>
      <div class="et-corpo et-${etapa}">${corpo}</div>
      <footer class="et-pe">
        ${etapa === 1 ? '<button type="button" class="et-rapido" data-rapido="1" title="Sorteia aparência, tino e negócio e começa já">Início rápido ⚡</button>' : ''}
        ${prox ? `<button type="button" class="prim et-go" data-nav="1">Próximo: ${prox.toLowerCase()} ›</button>` : ''}</footer>`;
    escolhaEl.className = 'f-' + FUNDO;
    escolhaEl.hidden = false; document.body.classList.add('com-escolha');
    if (etapa === 2) prevCria();
    if (etapa === 4) setTimeout(() => { for (const k in NEG_INFO) { const d = ilustra(k), a = escolhaEl.querySelector(`[data-ilu="${k}"]`), b = escolhaEl.querySelector(`[data-dentro="${k}"]`); if (a) a.src = d.fora; if (b) b.src = d.dentro; } }, 30);
    escolhaEl.onclick = cliqueCria; escolhaEl.oninput = digitaCria;
    if (CEL.on()) ligaCriaCel();
    encaixaCria(); setTimeout(encaixaCria, 150); setTimeout(encaixaCria, 700);
    const f = escolhaEl.querySelector('.et-go, .es-go'); if (f) f.focus({ preventScroll: true });
  }
  const reabreCria = () => { const y = escolhaEl.scrollTop, o = escolhaEl.querySelector('.vs-opc'), yo = o ? o.scrollTop : 0; telaCria(); escolhaEl.scrollTop = y; const o2 = escolhaEl.querySelector('.vs-opc'); if (o2) o2.scrollTop = yo; };
  const larg = v => Math.max(7, String(v || '').length + 3);
  function cliqueCria(ev) {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.nav) {
      const d = +b.dataset.nav;
      if (etapa === 1 && d < 0) { fechaEscolha(); return telaMenu(); }
      if (etapa === 1) JOG.nome = (JOG.nome.trim() || 'Cris').slice(0, 14);
      etapa = clamp(etapa + d, 1, 4); escolhaEl.scrollTop = 0; return telaCria();
    }
    if (b.dataset.ir) { etapa = +b.dataset.ir; escolhaEl.scrollTop = 0; return telaCria(); }
    if (b.dataset.k) { JOG[b.dataset.k] = +b.dataset.v; reabreCria(); }
    else if (b.dataset.ks) { JOG[b.dataset.ks] = b.dataset.v; reabreCria(); }
    else if (b.dataset.sexo) { JOG.sexo = b.dataset.sexo; ajustaSexo(); reabreCria(); }
    else if (b.dataset.sorteia) { sorteiaVisual(); reabreCria(); }
    else if (b.dataset.rapido) { inicioRapido(); }
    else if (b.dataset.parte) { abaCria = b.dataset.parte; reabreCria(); }
    else if (b.dataset.gira) { girar += +b.dataset.gira; prevCria(); }
    else if (b.dataset.dado) { const k = b.dataset.dado; JOG[k] = pick(SUG[k].filter(v => v !== JOG[k])); reabreCria(); }
    else if (b.dataset.vermais) { const d = escolhaEl.querySelector(`.es-${b.dataset.vermais} .es-mais-in`); if (d) CEL.janela(`Por dentro ${b.dataset.vermais === 'barraca' ? 'da barraca' : 'da bodega'}`, `<figure class="cj-fig"><img src="${(escolhaEl.querySelector(`[data-dentro="${b.dataset.vermais}"]`) || {}).src || ''}" alt=""></figure><div class="es-mais-in">${d.innerHTML}</div>`, { cls: 'cj-neg' }); }
    else if (b.dataset.tino && CEL.on()) { const ks = Object.keys(TINOS), car = escolhaEl.querySelector('.car'); if (car && car._car) car._car.vai(ks.indexOf(b.dataset.tino)); }
    else if (b.dataset.tino) { JOG.dom = b.dataset.tino; reabreCria(); }
    else if (b.dataset.tpag) { tinoPag = clamp(tinoPag + +b.dataset.tpag, 0, Math.ceil(Object.keys(TINOS).length / 2) - 1); SOM.fx('clique'); reabreCria(); }
    else if (b.dataset.tpg) { tinoPag = +b.dataset.tpg; reabreCria(); }
    else if (b.dataset.abre) {
      JOG.negocio = b.dataset.abre; JOG.nome = (JOG.nome.trim() || 'Cris').slice(0, 14); SLOT = 'p' + Date.now();
      fechaEscolha(); usaNegocio(JOG.negocio); novoJogo(); preparaCanvas(); preparo();
    }
  }
  // celular: liga os carrosséis da criação (o card à vista é o escolhido) e o giro do boneco com o dedo
  function ligaCriaCel() {
    if (etapa === 3) {
      const ks = Object.keys(TINOS);
      CEL.liga(escolhaEl.querySelector('.et-tino'), { i: Math.max(0, ks.indexOf(JOG.dom)), muda: k => {
        JOG.dom = ks[k];
        escolhaEl.querySelectorAll('.tino2').forEach(c => { const on = c.dataset.tino === JOG.dom; c.classList.toggle('on', on); c.setAttribute('aria-checked', on); const s2 = c.querySelector('.t2-sel'); if (s2) s2.textContent = on ? '✓ Esse é o seu tino' : 'Escolher esse'; });
        const f = escolhaEl.querySelector('.et-frase b'); if (f) f.textContent = TINOS[JOG.dom].frase;
      } });
      // o card à vista já é o escolhido
      const c0 = escolhaEl.querySelector(`.tino2[data-tino="${JOG.dom}"]`); if (c0) c0.classList.add('on');
    }
    if (etapa === 4) {
      const ks = Object.keys(NEG_INFO), go = escolhaEl.querySelector('.et-pe .et-go');
      CEL.liga(escolhaEl.querySelector('.et-4'), { i: Math.max(0, ks.indexOf(JOG.negocio)), muda: k => { JOG.negocio = ks[k]; if (go) { go.dataset.abre = ks[k]; go.textContent = NEG_INFO[ks[k]].cta; } } });
    }
    if (etapa === 2) {
      const bo = escolhaEl.querySelector('.vs-boneco'); if (!bo) return;
      let x0 = null, moveu = false;
      bo.addEventListener('pointerdown', ev => { x0 = ev.clientX; moveu = false; });
      bo.addEventListener('pointermove', ev => { if (x0 == null) return; const dx = ev.clientX - x0; if (Math.abs(dx) > 36) { girar += dx < 0 ? 1 : -1; x0 = ev.clientX; moveu = true; prevCria(); } });
      addEventListener('pointerup', () => { x0 = null; });
      bo.addEventListener('click', ev => { if (moveu) { ev.stopPropagation(); ev.preventDefault(); moveu = false; } }, true);
    }
  }
  function digitaCria(e) {
    const k = e.target.dataset && e.target.dataset.c; if (!k) return; JOG[k] = e.target.value;
    const l = e.target.closest('.lacuna'); if (l) l.style.setProperty('--w', larg(e.target.value) + 'ch');
    if (k === 'nome') { const a = escolhaEl.querySelector('.ass b'); if (a) a.textContent = e.target.value || 'Cris'; }
  }
  function prevCria() {
    const c = escolhaEl.querySelector('#prev'); if (!c) return;
    const r = retratoCv(specJog(), DIRS[((girar % 4) + 4) % 4], 9);
    c.width = r.width; c.height = r.height; c.getContext('2d').drawImage(r, 0, 0); c.parentElement.style.setProperty('--ar', (r.width / r.height).toFixed(3));
  }
  // etapa 1: a carta
  function etapaCarta() {
    const campo = k => `<span class="lacuna" style="--w:${larg(JOG[k])}ch"><input data-c="${k}" list="dl-${k}" value="${esc(JOG[k])}" aria-label="${k}"><datalist id="dl-${k}">${SUG[k].map(v => `<option value="${esc(v)}">`).join('')}</datalist><button type="button" class="dado" data-dado="${k}" title="Sortear" aria-label="Sortear">⚂</button></span>`;
    return `<div class="et-carta"><p class="et-dica">Escreva pra Painho e Mainha. ${CEL.toque ? 'Toque' : 'Clique'} nas lacunas pra mudar, ou jogue o dado. Em “de vocês” dá pra escolher filho, filha ou não dizer.</p>
      <section class="carta">
        <p class="cab">Vixe, Faliu! · ${DIAS[0].toLowerCase()} de manhã</p>
        <p class="ola">Painho, Mainha,</p>
        <p>Aqui é <span class="lacuna" style="--w:${larg(JOG.nome)}ch"><input id="iNome" data-c="nome" maxlength="14" value="${esc(JOG.nome)}" aria-label="Seu nome"></span>,
          <button type="button" class="tog" data-sexo="${PROX_SEXO[JOG.sexo] || 'filha'}" title="Trocar: filho, filha ou prefiro não dizer">${SEXO_TXT[JOG.sexo] || 'o filho'} de vocês ▾</button>.
          O povo da rua me chama de ${campo('apelido')} desde que eu nasci em ${campo('bairro')}.</p>
        <p>Vocês podem descansar sossegados: prometo ${campo('promessa')}.</p>
        <p class="ass">Um cheiro,<br><b>${esc(JOG.nome || 'Cris')}</b></p>
      </section>
      ${HER.length ? `<p class="her">Heranças desta tentativa: ${HER.map(h => esc(HERANCAS.find(x => x.id === h).nome)).join(', ')}</p>` : ''}</div>`;
  }
  // etapa 2: o visual. Clica numa parte do boneco (ou na etiqueta) e as opções daquela parte aparecem ao lado
  const PARTES = {
    cabelo:  { nome: 'Cabelo', lado: 'e', y: 14, zona: [0, 30] },
    rosto:   { nome: 'Rosto', lado: 'd', y: 42, zona: [30, 58] },
    roupa:   { nome: 'Roupa', lado: 'e', y: 70, zona: [58, 84] },
    embaixo: { nome: 'Embaixo', lado: 'd', y: 92, zona: [84, 100] },
    corpo:   { nome: 'Pele e corpo', lado: 'd', y: 67, zona: null }
  };
  const nomeDe = (lista, v) => { const x = lista.find(a => a[0] === v); return x ? x[1] : ''; };
  function resumoParte(k) {
    const cor = (kk, l) => l[JOG[kk]] ? l[JOG[kk]][1] : '';
    return {
      cabelo: `${nomeDe(ESTILOS, JOG.estilo)} · ${cor('cabelo', PAL.cabelo)}`,
      rosto: `${nomeDe(ROSTOS, JOG.rosto)} · ${nomeDe(ACES, JOG.aces)}`,
      roupa: `${nomeDe(ROUPAS_T, JOG.roupa)} ${nomeDe(PADROES, JOG.padrao).toLowerCase()} · ${cor('camisa', PAL.roupa)}`,
      embaixo: JOG.roupa === 'vestido' ? 'Vestido inteiro' : `${nomeDe(PERNAS, JOG.perna)} · ${cor('calca', PAL.roupa)}`,
      corpo: `${cor('pele', PAL.pele)} · ${nomeDe(CORPOS, JOG.corpo)}`
    }[k];
  }
  const idx = l => Math.floor(Math.random() * l.length);
  function sorteiaVisual() {
    JOG.pele = idx(PAL.pele); JOG.cabelo = idx(PAL.cabelo.slice(0, 8)); JOG.estilo = pick(doSexo(ESTILOS))[0];
    JOG.roupa = pick(doSexo(ROUPAS_T))[0]; JOG.padrao = pick(PADROES)[0]; JOG.camisa = idx(PAL.roupa);
    do { JOG.cor2 = idx(PAL.roupa); } while (JOG.cor2 === JOG.camisa);
    JOG.perna = pick(doSexo(PERNAS))[0]; JOG.calca = idx(PAL.roupa); JOG.corpo = pick(CORPOS)[0];
    JOG.rosto = Math.random() < 0.55 ? 'nada' : pick(doSexo(ROSTOS))[0]; JOG.aces = Math.random() < 0.55 ? 'nada' : pick(doSexo(ACES))[0];
  }
  function inicioRapido() {   // sorteia tudo e abre a bodega sem perguntar nada
    for (const k of ['apelido', 'bairro', 'promessa']) JOG[k] = pick(SUG[k]);
    JOG.sexo = Math.random() < 0.5 ? 'filha' : 'filho'; sorteiaVisual(); JOG.dom = pick(Object.keys(TINOS));
    JOG.negocio = Math.random() < 0.5 ? 'bodega' : 'barraca'; JOG.nome = (JOG.nome.trim() || 'Cris').slice(0, 14); SLOT = 'p' + Date.now();
    fechaEscolha(); usaNegocio(JOG.negocio); novoJogo(); preparaCanvas(); preparo();
    recado('Mainha', `Início rápido: ${nomeNeg() === 'barraca' ? 'barraca de coco na orla' : 'bodega em Tambaú'}, com tino de ${TINOS[JOG.dom].nome.toLowerCase()}. Boa sorte, ${JOG.nome}!`);
  }
  function etapaVisual() {
    if (!PARTES[abaCria]) abaCria = 'cabelo';
    const botoes = (k, lista) => `<div class="vs-botoes">${lista.map(([c, n], i) => `<button type="button" class="vs-bt${JOG[k] === i ? ' on' : ''}" data-k="${k}" data-v="${i}" style="--c:${c}" title="${n}" aria-label="${n}" aria-pressed="${JOG[k] === i}"><i></i></button>`).join('')}</div>`;
    const chips = (k, lista) => `<div class="vs-chips">${lista.map(([v, n]) => `<button type="button" data-ks="${k}" data-v="${v}" aria-pressed="${JOG[k] === v}">${n}</button>`).join('')}</div>`;
    const grupo = (rot, val, dentro) => `<section class="vs-grupo"><header><h4>${rot}</h4>${val ? `<small>${val}</small>` : ''}</header>${dentro}</section>`;
    const cor = (k, l) => l[JOG[k]] ? l[JOG[k]][1] : '';
    const OPC = {
      cabelo: grupo('Penteado', nomeDe(ESTILOS, JOG.estilo), chips('estilo', doSexo(ESTILOS))) + grupo('Cor do cabelo', cor('cabelo', PAL.cabelo), botoes('cabelo', PAL.cabelo)),
      rosto: grupo('Rosto', nomeDe(ROSTOS, JOG.rosto), chips('rosto', doSexo(ROSTOS))) + grupo('Acessório', nomeDe(ACES, JOG.aces), chips('aces', doSexo(ACES))),
      roupa: grupo('Peça', nomeDe(ROUPAS_T, JOG.roupa), chips('roupa', doSexo(ROUPAS_T))) + grupo('Estampa', nomeDe(PADROES, JOG.padrao), chips('padrao', PADROES))
        + grupo('Cor', cor('camisa', PAL.roupa), botoes('camisa', PAL.roupa)) + (JOG.padrao !== 'lisa' ? grupo('Segunda cor', cor('cor2', PAL.roupa), botoes('cor2', PAL.roupa)) : ''),
      embaixo: JOG.roupa === 'vestido' ? `<p class="vs-vazio">Com vestido não tem peça de baixo. Troque a peça em <button type="button" class="vs-link" data-parte="roupa">Roupa</button> para escolher bermuda, calça ou saia.</p>`
        : grupo('Peça de baixo', nomeDe(PERNAS, JOG.perna), chips('perna', doSexo(PERNAS))) + grupo('Cor de baixo', cor('calca', PAL.roupa), botoes('calca', PAL.roupa)),
      corpo: grupo('Tom de pele', cor('pele', PAL.pele), botoes('pele', PAL.pele)) + grupo('Corpo', nomeDe(CORPOS, JOG.corpo), chips('corpo', CORPOS))
    };
    const zonas = Object.entries(PARTES).filter(([, p]) => p.zona).map(([k, p]) => `<button type="button" class="vs-zona${abaCria === k ? ' on' : ''}" data-parte="${k}" style="top:${p.zona[0]}%;height:${p.zona[1] - p.zona[0]}%" aria-label="Mudar ${p.nome.toLowerCase()}"></button>`).join('');
    const tags = Object.entries(PARTES).map(([k, p]) => `<button type="button" class="vs-tag ${p.lado}${abaCria === k ? ' on' : ''}${p.zona ? '' : ' solta'}" data-parte="${k}" style="top:${p.y}%"><b>${p.nome}</b><small>${resumoParte(k)}</small></button>`).join('');
    return `<div class="et-visual">
      <div class="vs-palco"><span class="et-nome">${esc(JOG.nome || 'Cris')}<small>${esc(JOG.apelido || '')}</small></span>
        <div class="vs-boneco"><canvas id="prev"></canvas>${zonas}${tags}</div>
        <div class="vs-acoes"><div class="vs-gira"><button type="button" data-gira="-1" aria-label="Girar para a esquerda">‹</button><span>Girar</span><button type="button" data-gira="1" aria-label="Girar para a direita">›</button></div>
          <button type="button" class="vs-sorteia" data-sorteia="1"><span aria-hidden="true">⚂</span> Sortear visual</button></div></div>
      <div class="vs-painel">
        <header class="vs-cab"><small>Caderno de moldes</small><h3>${PARTES[abaCria].nome}</h3><p>${CEL.toque ? 'Toque' : 'Clique'} numa parte do boneco ou escolha aqui.</p></header>
        <nav class="vs-partes" aria-label="Partes">${Object.entries(PARTES).map(([k, p]) => `<button type="button" data-parte="${k}" aria-pressed="${abaCria === k}">${p.nome}</button>`).join('')}</nav>
        <div class="vs-opc">${OPC[abaCria]}</div></div></div>`;
  }
  // etapa 3: o tino
  // exemplos de quando cada tino ajuda (o teste mostrou que só o efeito não explicava)
  const TINO_EX = {
    conta: 'O freguês paga 50 num café de 7 e o visor já mostra: troco de 43.',
    prosa: 'Dona Socorro chega te chamando pelo nome, e a rua vem atrás.',
    pechincha: 'O saco de pão que custa 10 no atacado sai por 9. No fim da semana, faz diferença.',
    cobrar: 'Seu Biu pendura na segunda e, com jeitinho, paga na sexta mesmo.',
    paciencia: 'No pico da manhã a fila aguenta você terminar o troco sem ninguém ir embora.',
    pedemeia: 'Dá pra encher a prateleira no primeiro dia sem medo do aluguel de domingo.',
    ligeiro: 'Acabou o pão com gente no caixa? Você vai no depósito e volta antes de alguém bufar.',
    labia: 'Você sobe o refri pra 7 e ninguém torce o nariz.'
  };
  let tinoPag = null;
  function etapaTino() {
    const t = TINOS[JOG.dom], ks = Object.keys(TINOS), np = Math.ceil(ks.length / 2);
    if (tinoPag == null) tinoPag = Math.floor(Math.max(0, ks.indexOf(JOG.dom)) / 2);
    const par = ks.slice(tinoPag * 2, tinoPag * 2 + 2);
    const card = k => { const x = TINOS[k], on = JOG.dom === k;
      return `<button type="button" role="radio" class="tino2${on ? ' on' : ''}" data-tino="${k}" aria-checked="${on}" style="--tc:${x.cor}">
        <span class="t2-top"><span class="t2-ic">${icoTino(k)}</span><span class="t2-num"><b>${x.num}</b><small>${x.numTxt}</small></span></span>
        <b class="t2-nome">${x.nome}</b>
        <span class="t2-l bom"><i aria-hidden="true">▲</i><span><small>Ajuda</small>${x.efeito}</span></span>
        <span class="t2-l ruim"><i aria-hidden="true">▼</i><span><small>Cobra</small>${x.contraTxt}</span></span>
        <span class="t2-ex"><small>Na prática</small>${TINO_EX[k] || ''}</span>
        <span class="t2-sel">${on ? '✓ Esse é o seu tino' : 'Escolher esse'}</span></button>`; };
    if (CEL.on()) return `<div class="et-tino">
      <header class="et-cab"><p class="et-frase">“…eu tenho tino mesmo é pra <b>${t.frase}</b>.”</p></header>
      ${CEL.html(ks.map(card), 'Tinos')}</div>`;
    return `<div class="et-tino">
      <header class="et-cab"><small class="et-kick">Escolha o seu tino</small><p class="et-frase">“…eu tenho tino mesmo é pra <b>${t.frase}</b>.”</p>
      <p class="et-dica">Tino é o jeito que você tem pra coisa. Vale a partida inteira. Todo tino ajuda num canto e cobra noutro.</p></header>
      <div class="tinos-par">
        <button type="button" class="t2-seta" data-tpag="-1" ${tinoPag ? '' : 'disabled'} aria-label="Tinos anteriores">‹</button>
        <div class="t2-cards" role="radiogroup" aria-label="Seu tino">${par.map(card).join('')}</div>
        <button type="button" class="t2-seta prox" data-tpag="1" ${tinoPag < np - 1 ? '' : 'disabled'} aria-label="Mais tinos">›</button>
      </div>
      <nav class="t2-dots" aria-label="Páginas de tinos">${Array.from({ length: np }, (_, i) => `<button type="button" data-tpg="${i}" class="${i === tinoPag ? 'on' : ''}${ks.slice(i * 2, i * 2 + 2).includes(JOG.dom) ? ' tem' : ''}" aria-label="Página ${i + 1} de ${np}"></button>`).join('')}<span>${tinoPag + 1} de ${np}</span></nav></div>`;
  }
  // etapa 4: o negócio
  function etapaNegocio() {
    const av = avatarURL(JOG, '+y', 5), max = Math.max(...CHEGADAS, ...NEG_INFO.barraca.curva);
    const maxC = Math.max(...Object.values(NEG_INFO).flatMap(t => Object.values(t.clima)));
    const CLIMA = [['sol', '☀️', 'Sol'], ['nublado', '⛅', 'Nublado'], ['chuva', '🌧️', 'Chuva']];
    const lado = ([k, t]) => {
      const g = NEGOCIOS[k], inicio = Object.values(g.loja).filter(Boolean), maqs = Object.keys(g.MAQ).slice(0, 6);
      const vals = Object.values(t.clima), amp = Math.max(...vals) - Math.min(...vals);
      return `<article class="es-lado es-${k}">
        <div class="es-hero"><img class="es-fora" data-ilu="${k}" alt="${t.nome} vista de fora"><img class="es-eu" src="${av}" alt=""><span class="es-onde">${t.onde}</span><figure class="es-dentro"><img data-dentro="${k}" alt="${t.nome} por dentro"><figcaption>Por dentro</figcaption></figure></div>
        <div class="es-corpo">
          <header class="es-nome"><h2>${t.nome}</h2><p>${t.curto}</p></header>
          <section class="es-bloco es-num">
            <div><b class="num">${t.gente}</b><small>fregueses<br>por dia</small></div>
            <div><b class="num">${String(t.ticket).replace('.', ',')}</b><small>de lucro<br>por item</small></div>
            <div><b class="num">${t.risco || (amp > 60 ? 'alto' : 'baixo')}</b><small>risco com<br>o tempo</small></div>
          </section>
          <section class="es-bloco"><h4>Quanto sobra num dia, em contos</h4>
            <div class="es-clima">${CLIMA.map(([c, ic, n]) => `<div class="ec"><span class="ec-ic" aria-hidden="true">${ic}</span><span class="ec-n">${n}</span><span class="ec-tr"><i style="width:${Math.round(t.clima[c] / maxC * 100)}%"></i></span><b class="num">≈ ${t.clima[c]}</b></div>`).join('')}</div>
            <small class="es-nota">contos, no começo do jogo</small></section>
          <ul class="es-tracos">${t.traços.map(([ic, a, b]) => `<li title="${esc(b || a)}"><span aria-hidden="true">${ic}</span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</li>`).join('')}</ul>
          <details class="es-mais"><summary><span>Ver mais sobre ${t.nome === 'Bodega' ? 'a bodega' : 'a barraca'}</span><span>Fechar</span></summary><div class="es-mais-in">
<section class="es-bloco"><h4>Quando o povo aparece</h4><div class="es-curva" aria-label="Movimento por hora, das 6h às 19h">${t.curva.map(v => `<i style="height:${Math.round(v / max * 100)}%"></i>`).join('')}</div><div class="es-horas"><span>6h</span><span>12h</span><span>19h</span></div></section>
<section class="es-bloco es-comeca"><h4>Começa vendendo</h4><div class="es-ics">${inicio.map(id => `<span title="${esc(PROD[id].nome)}">${imgP(id, 'mini')}<em>${esc(PROD[id].nome)}</em></span>`).join('')}</div></section>
            <blockquote class="es-fala"><b>${t.quem}</b> ${t.fala}</blockquote>
            <p class="es-res">${t.resumo}</p>
            <h4>Quem compra</h4><ul class="es-quem">${t.freguesia.map(f => `<li>${f}</li>`).join('')}</ul>
            <h4>Pra crescer depois</h4><div class="es-maq">${maqs.map(m => `<span title="${esc(g.MAQ[m].nome)}"><img src="${icoM(m)}" alt=""><em>${esc(g.MAQ[m].nome)}</em></span>`).join('')}</div>
            <h4>Cuidado com</h4><p class="es-perigo">${t.perigo}</p>
          </div></details>
          ${CEL.on() ? `<button type="button" class="bt-ter es-vermais" data-vermais="${k}">Ver mais sobre ${t.nome === 'Bodega' ? 'a bodega' : 'a barraca'}</button>` : ''}
          <button type="button" class="prim es-go" data-abre="${k}">${t.cta}</button>
        </div></article>`;
    };
    if (CEL.on()) return `<h1 class="es-tit">Onde ${esc(JOG.nome || 'Cris')} vai começar?</h1>${CEL.html(Object.entries(NEG_INFO).map(lado), 'Negócios')}`;
    return `<h1 class="es-tit">Onde ${esc(JOG.nome || 'Cris')} vai começar?</h1><div class="es-lados">${Object.entries(NEG_INFO).map(lado).join('')}</div>`;
  }

  // 0) tela inicial: partidas salvas + nova partida
  const faz = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'agora há pouco' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? 'dia' : 'dias'}`; };
  let confirmaApagar = null;
  function telaMenu() {
    fase = 'inicio'; SLOT = null;
    const t = todas(), lista = Object.entries(t).sort((a, b) => b[1].quando - a[1].quando);
    if (!lista.length) return telaInicio();
    const card = ([id, d]) => {
      const S2 = d.S, sem = Math.floor((S2.dia - 1) / 7) + 1, aper = S2.caixa >= CONTA ? 'Aluguel garantido' : `Faltam ${Math.round(CONTA - S2.caixa)} pro aluguel`;
      return `<article class="sv" data-sv="${id}">
        <div class="sv-palco"><img class="sv-av" data-av="${id}" alt="${esc(d.JOG.nome || 'Cris')}"><span class="sv-chao"></span>
          <span class="sv-dia"><b class="num">${S2.dia}</b><small>dia</small></span>
          ${confirmaApagar === id ? `<span class="sv-conf"><small>Apagar de vez?</small><button type="button" class="perigo" data-apaga="${id}">Apagar</button><button type="button" class="leve2" data-nao="1">Não</button></span>`
            : `<button type="button" class="sv-lixo" data-quer="${id}" aria-label="Apagar a partida de ${esc(d.JOG.nome || 'Cris')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button>`}</div>
        <div class="sv-info">
          <small class="sv-kick">${esc(S2.nomeLoja || (S2.negocio === 'barraca' ? 'Barraca de coco' : 'Bodega'))} · semana ${sem}</small>
          <h3>${esc(d.JOG.nome || 'Cris')}</h3>
          <dl class="sv-num"><div><dt>No caixa</dt><dd><b class="num">${Math.round(S2.caixa)}</b> contos</dd></div><div><dt>Fama</dt><dd><b class="num">${Math.round(S2.fama)}</b></dd></div></dl>
          <p class="sv-meta" title="${aper} · ${d.fase === 'noite' ? 'parou de noite' : d.fase === 'expediente' ? `parou às ${hhmm(S2.min)}` : 'parou de manhã'}">${aper} · salvo ${faz(d.quando)}</p>
          <button type="button" class="prim sv-go" data-cont="${id}">Continuar</button>
        </div></article>`;
    };
    if (CEL.on()) {
      // celular (Gustavo 11/12): uma partida por vez, setas nas laterais a meia altura; arrastando até o fim aparece o personagem novo; "Novo jogo" é a ação de baixo
      const nova = `<button type="button" class="sv sv-nova" data-nova="1"><span class="mais">+</span><b>Personagem novo</b><small>Escrever outra carta e abrir um negócio do zero</small></button>`;
      abre(`<div class="menu-t"><h2>Vixe, Faliu!</h2><p>Toque na partida para continuar.</p></div>
        <div class="sv-car">${CEL.html([...lista.map(card), nova], 'Partidas')}</div>
        <button type="button" class="prim sv-cta" id="bNova">Novo jogo</button>`, '[data-cont]');
      CEL.liga(painel.querySelector('.sv-car'), { i: 0 });
    } else abre(`<div class="menu-t"><h2>Vixe, Faliu!</h2><p>Escolha uma partida para continuar, ou escreva uma carta nova para Painho e Mainha.</p></div>
      <div class="sv-grade">${lista.map(card).join('')}
        <button type="button" class="sv sv-nova" id="bNova"><span class="mais">+</span><b>Partida nova</b><small>Escrever outra carta e abrir um negócio do zero</small></button></div>`, '[data-cont]');
    document.body.classList.add('sem-hud');   // sem partida aberta, o HUD (dia, dinheiro) não tem o que mostrar
    const AV = {};
    for (const [id, d] of lista) { AV[id] = Object.fromEntries(DIRS.map(dr => [dr, avatarURL(d.JOG, dr, 5)])); const im = painel.querySelector(`[data-av="${id}"]`); if (im) im.src = AV[id]['+y']; }
    // o boneco olha para o cursor: escolhe a direção mais perto e inclina um tiquinho
    painel.onpointermove = ev => {
      for (const c of painel.querySelectorAll('.sv[data-sv]')) {
        const im = c.querySelector('.sv-av'), r = im.getBoundingClientRect(), dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * 0.4);
        const dir = dy >= 0 ? (dx < 0 ? '+y' : '+x') : (dx < 0 ? '-x' : '-y');
        const src = AV[c.dataset.sv][dir]; if (im.dataset.dir !== dir) { im.src = src; im.dataset.dir = dir; }
        const k = Math.min(1, Math.hypot(dx, dy) / 600);
        im.style.transform = `translate(${clamp(dx / 40, -6, 6) * k}px, ${clamp(dy / 60, -4, 4) * k}px)`;
      }
    };
    painel.onclick = ev => {
      const sai = () => { painel.onclick = painel.onpointermove = null; confirmaApagar = null; };
      const b = ev.target.closest('button');
      if (!b) { const c = ev.target.closest('.sv[data-sv]'); if (c && !confirmaApagar) { sai(); continua(t[c.dataset.sv], c.dataset.sv); } return; }   // tocar no card já continua
      if (b.dataset.cont) { const d = t[b.dataset.cont]; sai(); continua(d, b.dataset.cont); }
      else if (b.dataset.quer && CEL.on()) {
        // celular: confirmação numa janela própria (Gustavo 11/12)
        const id = b.dataset.quer, nome = esc((t[id].JOG && t[id].JOG.nome) || 'Cris');
        CEL.janela(`Excluir ${nome}?`, `<p class="cj-txt">A partida de ${nome} some de vez, com a loja e o dinheiro dessa história. Não tem como desfazer.</p>`, { cls: 'cj-apaga',
          pe: `<button type="button" class="bt-sec" data-nao="1">Cancelar</button><button type="button" class="perigo" data-sim="1">Excluir</button>`,
          clique: e2 => { if (e2.target.closest('[data-nao]')) CEL.fechaJanela(); else if (e2.target.closest('[data-sim]')) { CEL.fechaJanela(); apaga(id); telaMenu(); } } });
      }
      else if (b.dataset.quer) { confirmaApagar = b.dataset.quer; telaMenu(); }
      else if (b.dataset.nao) { confirmaApagar = null; telaMenu(); }
      else if (b.dataset.apaga) { apaga(b.dataset.apaga); confirmaApagar = null; telaMenu(); }
      else if (b.id === 'bNova' || b.dataset.nova) { sai(); JOG = { ...JOG0 }; telaInicio(); }
    };
  }
  function avatarURL(jog, dir, a) {
    const guarda = JOG; JOG = { ...JOG0, ...jog };
    const sp = specJog(); JOG = guarda;
    return retratoURL(sp, dir || '+y', a || 3);
  }

  // retratos de gente para a interface: o mesmo 3D da cena (com o motor antigo de reserva)
  const RET = {};
  function retratoCv(spec, dir, a) {
    const c = T3D.retrato(JSON.stringify(spec), () => G3.partes(spec), YAW[dir || '+y'] || 0, a * 1.6);
    if (c) return c;
    const r = VF.render(G3.modelo(spec, dir || '+y'), a * 0.75, 'meio', 'pixel', true), v = document.createElement('canvas');
    v.width = r.W; v.height = r.H; v.getContext('2d').putImageData(new ImageData(r.data, r.W, r.H), 0, 0); return v;
  }
  function retratoURL(spec, dir, a) { const k = JSON.stringify(spec) + (dir || '') + a; return RET[k] || (RET[k] = retratoCv(spec, dir, a).toDataURL()); }
  // ===== ícones em voxel (cards) =====
  const ICON = {};
  function iconURL(key, w, a) {
    if (ICON[key]) return ICON[key];
    const r = VF.render(w, a, 'meio', 'pixel', true), c = document.createElement('canvas');
    c.width = r.W; c.height = r.H; c.getContext('2d').putImageData(new ImageData(r.data, r.W, r.H), 0, 0);
    return (ICON[key] = c.toDataURL());
  }
  const icoP = id => iconURL('p:' + id, CENA.icone(id), 4);
  const icoM = m => iconURL('m:' + m, CENA.iconeMaq(m), 2);
  const imgP = (id, cls) => `<img class="${cls || 'ico'}" src="${icoP(id)}" alt="">`;

  // 2) madrugada: o app de compras do atacado
  let compra = {}, filtroCat = 'tudo', busca = '', pagina = 0;
  const POR_PAG = 4;
  function preparo() {
    fase = 'preparo'; sorteiaClima(); S.min = 6 * 60;
    novoExpediente(); S.folhetos = sorteiaFolhetos(); salva();
    telaCartas(); hud();
  }
  // ===== folhetos de cordel: escolher 1 de 3 toda manhã =====
  const cartaEf = (k, pad) => { const c = S && S.hoje && S.hoje.carta; return c && c[k] != null ? c[k] : pad; };
  // monte de folhetos: o que já apareceu só volta quando o monte acaba; 70% comum, 25% raro, 5% mítico
  function sorteiaFolhetos() {
    const sem = Math.floor((S.dia - 1) / 7);
    if (!S.monte || !S.monte.length) S.monte = CARTAS.map(c => c.id);
    const doMonte = () => S.monte.map(id => CARTAS.find(c => c.id === id)).filter(Boolean);
    const podeMitica = S.dia >= 5 && S.miticaSem !== sem;
    const out = [];
    S.semRara = S.semRara || 0;
    for (let i = 0; i < 3; i++) {
      if (!doMonte().some(c => !out.includes(c) && !out.some(o => o.tipo === c.tipo))) S.monte = CARTAS.map(c => c.id).filter(id => !out.some(o => o.id === id));
      let rar = i === 0 && S.semRara >= 4 ? 'rara' : null;
      if (!rar) { const r = Math.random() * 100; rar = r < 5 && podeMitica && !out.some(o => o.rar === 'mitica') ? 'mitica' : r < 30 ? 'rara' : 'comum'; }
      const ok = c => !out.includes(c) && !out.some(o => o.tipo === c.tipo) && (c.rar !== 'mitica' || podeMitica);
      let pool = doMonte().filter(c => c.rar === rar && ok(c));
      if (!pool.length) pool = doMonte().filter(c => c.rar !== 'mitica' && ok(c));
      if (!pool.length) pool = CARTAS.filter(c => c.rar !== 'mitica' && ok(c));
      out.push(pick(pool));
    }
    S.monte = S.monte.filter(id => !out.some(c => c.id === id));
    S.semRara = out.some(c => c.rar !== 'comum') ? 0 : S.semRara + 1;
    if (out.some(c => c.rar === 'mitica')) S.miticaSem = sem;
    META.folhetos = META.folhetos || {}; for (const c of out) META.folhetos[c.id] = 1; gravaMeta();   // vistos na banca (não vai para o álbum)
    return out.map(c => c.id);
  }
  let avisoFolheto = null;
  const ARTE = {};
  // xilogravura de verdade (Magnific, Seedream 5.5): tinta preta em PNG transparente, o papel do folheto aparece por baixo
  function arteCarta(c) { return 'folheto/' + c.id + '.png'; }
  function arteCartaVoxel(c) {
    if (ARTE[c.id]) return ARTE[c.id];
    let w, a;
    if (c.arte.prod) { w = CENA.icone(c.arte.prod); a = 7; }
    else {
      const specs = { socorro: FIXOS.socorro.spec, biu: FIXOS.biu.spec, damiao: DAMIAO,
        turista: { pele: '#d9a37e', roupa: 'camisa', c1: '#f3eee2', c2: '#e86a92', padrao: 'chita', perna: 'bermuda', cp: '#2a5aa6', cabelo: '#6b4a2e', estilo: 'chapeu', chinelo: '#2f2f33', aces: 'escuros', corpo: 'cheinho' },
        primo: { pele: '#8d5a3b', roupa: 'regata', c1: '#3f9a4c', perna: 'bermuda', cp: '#2f2f33', cabelo: '#1f1a18', estilo: 'bone', c2: '#c8322b', chinelo: '#f2c230', rosto: 'bigode', corpo: 'forte' },
        radialista: { pele: '#7a4a32', roupa: 'camisa', c1: '#2a5aa6', c2: '#f2c230', padrao: 'listra', perna: 'calca', cp: '#2f2f33', cabelo: '#cfc8be', estilo: 'careca', chinelo: '#2f2f33', aces: 'oculos', rosto: 'barba' } };
      w = G3.modelo(specs[c.arte.gente], '+y'); a = 4.5;
    }
    const r = VF.render(w, a, 'meio', 'pixel', true), cv2 = document.createElement('canvas');
    cv2.width = r.W; cv2.height = r.H;
    // xilogravura: o limiar sai da própria imagem, para pele escura e roupa clara não virarem só mancha
    const d = new Uint8ClampedArray(r.data.length), bay = [0, 2, 3, 1], L2 = [];
    const lumA = i => (r.data[i * 4] * 0.3 + r.data[i * 4 + 1] * 0.59 + r.data[i * 4 + 2] * 0.11) / 255;
    for (let i = 0; i < r.W * r.H; i++) if (r.data[i * 4 + 3]) L2.push(lumA(i));
    L2.sort((x, y) => x - y);
    const lim = L2.length ? L2[Math.floor(L2.length * 0.45)] : 0.4;
    for (let i = 0; i < r.W * r.H; i++) {
      const x = i % r.W, y = (i / r.W) | 0; if (!r.data[i * 4 + 3]) continue;
      const lum = lumA(i), borda = !r.data[(i - 1) * 4 + 3] || !r.data[(i + 1) * 4 + 3] || !r.data[(i - r.W) * 4 + 3] || !r.data[(i + r.W) * 4 + 3];
      if (borda || lum < lim - 0.06 + bay[((x >> 1) & 1) + 2 * ((y >> 1) & 1)] * 0.05) d.set([29, 26, 23, 255], i * 4);
    }
    cv2.getContext('2d').putImageData(new ImageData(d, r.W, r.H), 0, 0);
    return (ARTE[c.id] = cv2.toDataURL());
  }
  function aplicaCarta(c) {
    const ef = c.ef;
    S.hoje.carta = { id: c.id, ...ef };
    if (ef.clima) { S.hoje.clima = ef.clima; S.hoje.prev = ef.clima; }
    if (ef.fama) mudaFama(ef.fama);
    if (ef.caixa) S.caixa += ef.caixa;
    if (ef.conc) { const l = naLoja().filter(id => !PROD[id].perece); if (l.length) S.hoje.conc = pick(l); }
    if (ef.fiadoBiu) { const e = S.caderno.find(d => d.nome === 'Seu Biu'); if (e) e.valor += ef.fiadoBiu; else S.caderno.push({ nome: 'Seu Biu', valor: ef.fiadoBiu, conf: FIXOS.biu.conf, dias: 0, spec: FIXOS.biu.spec }); }
    if (ef.perde) for (const [k, n] of Object.entries(ef.perde)) { const q = Math.min(n, S.prat[k] || 0); S.prat[k] -= q; if (q < n) S.estoque[k] = Math.max(0, S.estoque[k] - (n - q)); }
    S.semana = null;
  }
  function telaCartas() {
    if (!S.folhetos || !S.folhetos.length) S.folhetos = sorteiaFolhetos();
    const cs = S.folhetos.map(id => CARTAS.find(c => c.id === id)).filter(Boolean);
    const mit = cs.some(c => c.rar === 'mitica'), rara = cs.some(c => c.rar === 'rara');
    const folhetoH = (c, i) => `<button type="button" class="folheto rar-${c.rar}" data-carta="${c.id}" style="--papel:${c.rar === 'comum' ? '#ece5d2' : c.papel};--tinta:${c.papel};--rot:${[-1.2, 0.6, 1.4][i]}deg">
        <span class="fo-n"><span>Folheto nº ${S.dia * 3 + i}</span><em class="fo-rar">${RARIDADE[c.rar].nome}</em></span>
        ${c.rar !== 'comum' ? `<span class="fo-selo" aria-hidden="true">${c.rar === 'mitica' ? 'MÍTICO' : 'RARO'}</span>` : ''}
        <b class="fo-t">${esc(c.titulo)}</b>
        <span class="fo-arte"><img src="${arteCarta(c)}" alt=""></span>
        <i class="fo-v">${c.verso.map(esc).join('<br>')}</i>
        <span class="fo-ef"><span class="bom">${esc(c.bom)}</span>${c.ruim ? `<span class="ruim">${esc(c.ruim)}</span>` : '<span class="sem-ruim">Sem lado ruim</span>'}</span>
        <span class="fo-go">Levar este · 1 conto</span></button>`;
    if (CEL.on()) {
      // celular: tela cheia, um folheto grande por vez; a ação fica no rodapé
      abre(`<div class="folhetos-t"><h2>Folhetos do dia</h2><p class="cel-fala"><b>Mainha:</b> ${mit ? 'Vixe! Tem folheto mítico hoje!' : rara ? 'Tem folheto raro na banca, meu bem!' : 'Leve um, que muda o dia de hoje!'}</p></div>
        <div class="cel-fol">${CEL.html(cs.map((c, i) => folhetoH(c, i).replace('<button type="button" class="folheto', '<div class="folheto').replace(/<span class="fo-go">([^<]*)<\/span><\/button>$/, '<button type="button" class="prim fo-levar" data-levar="1">$1</button></div>')), 'Folhetos')}</div>`, '.fo-levar');
      const st = CEL.liga(painel.querySelector('.cel-fol'), { i: 0 });
      painel.onclick = ev => {
        const lev = ev.target.closest('[data-levar]');
        if (!lev) return;
        const c = cs[st ? st.i : 0]; if (!c) return;
        painel.onclick = null; SOM.fx('compra'); META.lidos = META.lidos || {}; META.lidos[c.id] = (META.lidos[c.id] || 0) + 1; gravaMeta(); aplicaCarta(c); S.caixa -= 1; salva(); desenhaPreparo(); hud();
      };
      return;
    }
    abre(`<div class="folhetos-t"><h2>Folhetos do dia</h2><p>O vendedor de cordel passou na porta antes do galo cantar. Leve um: ele muda só o dia de hoje.${mit ? ' <b class="fo-aviso mit">Vixe! Tem um folheto mítico hoje.</b>' : rara ? ' <b class="fo-aviso">Tem folheto raro na banca.</b>' : ''}</p>
      <p class="fo-monte">${S.monte.length} folhetos no monte até ele embaralhar de novo</p></div>
      <div class="folhetos">${cs.map((c, i) => `<button type="button" class="folheto rar-${c.rar}" data-carta="${c.id}" style="--papel:${c.rar === 'comum' ? '#ece5d2' : c.papel};--tinta:${c.papel};--rot:${[-1.2, 0.6, 1.4][i]}deg">
        <span class="fo-n"><span>Folheto nº ${S.dia * 3 + i}</span><em class="fo-rar">${RARIDADE[c.rar].nome}</em></span>
        ${c.rar !== 'comum' ? `<span class="fo-selo" aria-hidden="true">${c.rar === 'mitica' ? 'MÍTICO' : 'RARO'}</span>` : ''}
        <b class="fo-t">${esc(c.titulo)}</b>
        <span class="fo-arte"><img src="${arteCarta(c)}" alt=""></span>
        <i class="fo-v">${c.verso.map(esc).join('<br>')}</i>
        <span class="fo-ef"><span class="bom">${esc(c.bom)}</span>${c.ruim ? `<span class="ruim">${esc(c.ruim)}</span>` : '<span class="sem-ruim">Sem lado ruim</span>'}</span>
        <span class="fo-go">Levar este · 1 conto</span></button>`).join('')}</div>`, '.folheto');
    if (mit && !reduz && !OPC.calmo) setTimeout(() => { const e = painel.querySelector('.rar-mitica'); if (e) { const r = e.getBoundingClientRect(); for (let k = 0; k < 3; k++) setTimeout(() => confeteEm(r.left + r.width / 2, r.top + 40), k * 280); } SOM.fx('compra'); }, 350);
    painel.onclick = ev => {
      const b = ev.target.closest('[data-carta]'); if (!b) return;
      const c = CARTAS.find(x => x.id === b.dataset.carta);
      painel.onclick = null; SOM.fx('compra'); META.lidos = META.lidos || {}; META.lidos[c.id] = (META.lidos[c.id] || 0) + 1; gravaMeta(); aplicaCarta(c); S.caixa -= 1; salva(); desenhaPreparo(); hud();
    };
  }
  function novoExpediente() {
    decidindo = null; document.body.classList.remove('decidindo'); filaRec.length = 0;
    S.st = { receita: 0, compras: 0, pendurado: 0, atendidos: 0, demora: 0, caro: 0, caroItem: 0, acabou: 0, lotado: 0, trocoErrado: 0, vendas: {}, lucro: {} };
    S.solAlug = null; novoSalao(); S.vh = {}; S.faltou = {}; S.querem = {}; S.recHora = Array(14).fill(0); S.promos = []; S.enc = null; S.encZ = null; desenhaEnc(true); S.ped = null; S.pedidos = null; aberto = null;
    compra = Object.fromEntries(ORDEM.map(k => [k, 0]));
    J.x = L.caixa[0]; J.y = L.caixa[1]; J.dir = L.olhaJ; J.tarefa = null; J.path = null; J.leva = null; J.local = 'caixa'; J.espera = 0;
    clientes.concat(passantes).forEach(limpa); clientes = []; passantes = []; fila = []; fechaCaixa();
    montaEquipe();
  }
  const ABAS_CAT = [['tudo', 'Tudo'], ['loja', 'Na loja'], ['padaria', 'Padaria'], ['seco', 'Mercearia'], ['frio', 'Geladeira'], ['gelado', 'Freezer'], ['lanche', 'Lanches']];
  let ajusta = null;   // card com o preço aberto
  const semAc = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function buscaDe(id) {
    const p = PROD[id], ped = (S.ontem.querem || {})[id];
    return semAc([p.nome, p.un, CATS[p.cat] ? CATS[p.cat].nome : '', p.cat, vagaDe(id) ? 'na loja' : 'fora da loja', p.perece ? 'perece pao fresco' : '', liberado(id) ? '' : 'travado maquina', ped ? 'pediram' : '', compra[id] ? 'pedido carrinho' : '',
      { frio: 'gelado geladeira bebida', gelado: 'sorvete picole freezer', padaria: 'pao cafe da manha', lanche: 'comida lanche' }[p.cat] || ''].join(' '));
  }
  const casaBusca = (id, q) => !q || semAc(q).split(/\s+/).filter(Boolean).every(t => buscaDe(id).includes(t));
  function cardProd(id) {
    const p = PROD[id], na = !!vagaDe(id), lib = liberado(id), m = precisaDe(id), pr = S.preco[id], lucro = pr - custo(id);
    const r = pr / p.justo, etq = r > 1.15 ? 'caro' : r < 0.95 ? 'barato' : 'justo', ont = (S.ontem.vendas || {})[id], ped = (S.ontem.querem || {})[id];
    const sub = compra[id] * custo(id), tem = S.prat[id] + S.estoque[id], aj = ajusta === id, cap = dep(), fr = Math.min(1, (tem + compra[id]) / cap);
    const selos = [!lib ? '<span class="at-selo trav">travado</span>' : na ? '<span class="at-selo ok">na loja</span>' : '<span class="at-selo fora">fora da loja</span>',
      ped ? `<span class="at-selo ped">pediram ${ped}×</span>` : '', p.perece ? '<span class="at-selo per">perece</span>' : ''].join('');
    let pe;
    if (!lib) pe = `<div class="at-pe trava"><img src="${icoM(m)}" alt=""><span>Libera de noite, com a máquina<br><b>${MAQ[m].nome}</b></span></div>`;
    else if (!na) { const v = livreCat(p.cat); pe = `<div class="at-pe"><button type="button" class="cp-poe" data-poe="${id}" ${v ? '' : 'disabled'}>${v ? 'Pôr na loja' : CATS[p.cat].onde[0].toUpperCase() + CATS[p.cat].onde.slice(1) + ' cheia'}</button></div>`; }
    else if (aj) pe = `<div class="at-pe aj"><span class="cp-rot">Vende por</span><span class="cp-step pq"><button type="button" data-p="${id}" data-d="-1" aria-label="baixar preço">−</button><b class="num">${pr}</b><button type="button" data-p="${id}" data-d="1" aria-label="subir preço">+</button></span><small class="${etq}">${etq}</small>
        <div class="cp-aj-bt">${p.cat !== 'lanche' ? `<button type="button" class="cp-link" data-tira="${id}">Tirar da loja</button>` : '<span></span>'}<button type="button" class="cp-ok" data-aj="${id}">Pronto</button></div></div>`;
    else pe = `<div class="at-pe"><span class="cp-step"><button type="button" data-c="${id}" data-d="-1" aria-label="menos ${p.nome}">−</button><b class="num">${compra[id]}</b><button type="button" data-c="${id}" data-d="1" aria-label="mais ${p.nome}">+</button></span><span class="at-sub">${sub ? `pedido<b class="num">−${sub}</b>` : ''}</span></div>`;
    const est = lib ? `<div class="at-est"><div class="lin"><span>Estoque <b class="num">${tem}${compra[id] ? ' +' + compra[id] : ''}</b> de ${cap}</span><span>${ont ? `ontem vendeu <b class="num">${ont}</b>` : 'ontem —'}</span></div><i class="at-bar ${tem + compra[id] === 0 ? 'zero' : tem + compra[id] <= 3 ? 'pouco' : ''}"><i style="width:${fr * 100}%"></i></i></div>` : '';
    return `<article class="at ${na ? 'na' : ''} ${lib ? '' : 'off'} ${compra[id] ? 'tem-ped' : ''}" data-id="${id}" style="--c:${p.cor[0]}">
      <div class="at-cab"><span class="at-foto"><img src="${icoP(id)}" alt="">${compra[id] ? `<b class="at-qt num">${compra[id]}</b>` : ''}</span><div class="at-nm"><h4>${p.nome}</h4><small>${p.un}</small><div class="at-selos">${selos}</div></div></div>
      <div class="at-num"><span>custa<b class="num">${custo(id)}</b></span>${na && lib && !aj ? `<button type="button" class="at-preco" data-aj="${id}" aria-label="Mudar o preço de ${p.nome}">vende<b class="num">${pr}<i aria-hidden="true">✎</i></b></button>` : `<span>vende<b class="num">${pr}</b></span>`}<span class="luc ${lucro > 0 ? 'pos' : 'neg'}">lucro<b class="num">${lucro > 0 ? '+' : ''}${lucro}</b></span></div>
      ${aj ? '' : est}${pe}</article>`;
  }
  // ===== compra da madrugada: a venda do Seu Damião (cena à parte) =====
  let corredor = null, selP = null;
  const CORR = ['padaria', 'seco', 'frio', 'gelado', 'lanche'];
  function falaDamiao(tot) {
    const sobra = S.caixa - tot, p = selP && PROD[selP], ped = selP && (S.ontem.querem || {})[selP];
    if (p && !liberado(selP)) return `Esse aí só vendendo com ${MAQ[precisaDe(selP)].nome.toLowerCase()}. Compra de noite que eu trago.`;
    if (p && ped) return `Ontem procuraram ${p.nome.toLowerCase()} ${ped} vez${ped > 1 ? 'es' : ''} na sua loja, viu?`;
    if (p && !vagaDe(selP)) return `${p.nome} não tá na sua loja ainda. Bota num lugar vazio e leva.`;
    if (sobra < CONTA && tot) return `Óia o aluguel de domingo, hein! Vai sobrar ${Math.round(sobra)}.`;
    if (p && p.perece) return `${p.nome} é do dia: o que sobrar de noite vai pro lixo.`;
    if (tot) return pick(['Tá levando bem! Mais alguma coisa?', 'Bom gosto, viu? Isso aí sai que só.', 'Anotei na caderneta. Chega antes do galo cantar.']);
    return S.hoje.festa ? 'Dizem que hoje tem festa na rua. Leva mais que vende!' : 'Bom dia! Toca num produto da prateleira pra ver.';
  }
  // por que só cabe X: cada móvel tem seus lugares; mais lugar se compra de noite
  function porQueLugares(c, n, trav) {
    const onde = CATS[c].onde, art = /^(estante|geladeira|bancada|prateleira|carrinho)/.test(onde) ? 'A' : 'O';
    const mais = trav.map(m => m === 'casa' ? 'a casa do lado' : MAQ[m] ? `${MAQ[m].nome.toLowerCase()} (${MAQ[m].custo} contos)` : '').filter(Boolean);
    return `${art} ${onde} da sua loja só tem ${n} ${n === 1 ? 'lugar' : 'lugares'}: cada lugar expõe um produto. ${mais.length ? `Para ter mais, compre de noite em <b>Melhorar a loja</b>: ${mais.join(' ou ')}.` : 'Produto que zerou libera o lugar sozinho.'}`;
  }
  // quantas colunas de corredor: telas largas mostram 3, as outras 2 (no celular, 1)
  const dpCols = n => innerWidth < 700 ? 1 : innerWidth >= 1800 ? Math.min(3, n) : Math.min(2, n);
  function desenhaPreparo() {
    const h = S.hoje, rolouDp = !painel.hidden && painel.classList.contains('dp-painel'), y0Dp = painel.scrollTop;
    const prev = { sol: 'Sol forte o dia todo', nublado: 'Céu nublado, sem chuva', chuva: 'Chuva no meio do dia' }[h.prev];
    if (!h.nota) h.nota = h.festa ? 'Tem comemoração na rua hoje: deve vir mais gente.' : h.cafeCaro ? 'O café subiu no atacado.' : pick(['Feira livre no sábado, perto do Busto de Tamandaré.', 'Obra na orla de Tambaú: caminhão passando cedo.', 'Missa às 19h na capela: movimento depois.', 'Maré alta à tarde em Cabo Branco.']);
    const tot = ORDEM.reduce((a, k) => a + compra[k] * custo(k), 0), sobra = Math.round(S.caixa - tot);
    const corrs = CORR.filter(c => ORDEM.some(id => PROD[id].cat === c));
    if (!corrs.includes(corredor)) corredor = corrs[0];
    const ci = corrs.indexOf(corredor);
    if (selP && !ORDEM.includes(selP)) selP = null;
    const ICC = ehBarraca() ? { padaria: 'cocada', seco: 'castanha', frio: 'coco', gelado: 'picole', lanche: 'tapioca' } : { padaria: 'pao', seco: 'flocao', frio: 'refri', gelado: 'picole', lanche: 'coxinha' };
    // lugares na loja de cada corredor
    const travDe = c => [...new Set(VAGAS.filter(v => v.cat === c && !v.fixo && !vagaOk(v)).map(v => v.precisa))];
    const lugaresDe = c => {
      if (c === 'lanche') return '<span class="dp-lug" title="Cada lanche vem com a sua máquina">cada um com a sua máquina</span>';
      const todas = VAGAS.filter(v => v.cat === c && !v.fixo), ok = todas.filter(vagaOk), usadas = ok.filter(v => S.loja[v.id] && !zerada(v)).length, trav = travDe(c);
      return `<span class="dp-lug" title="${esc(porQueLugares(c, ok.length, trav).replace(/<[^>]+>/g, ''))}">${ok.map(v => `<i class="${S.loja[v.id] && !zerada(v) ? 'oc' : ''}"></i>`).join('')}${trav.map(() => '<i class="tr"></i>').join('')} <b>${ok.length ? usadas + ' de ' + ok.length + (ok.length === 1 ? ' lugar' : ' lugares') : 'sem lugar ainda'}</b></span>`;
    };
    const prodsDe = c => ORDEM.filter(id => PROD[id].cat === c).sort((a, b) => (liberado(b) - liberado(a)) || (!!vagaDe(b) - !!vagaDe(a)));
    // prateleira
    const item = id => {
      const p = PROD[id], lib = liberado(id), na = !!vagaDe(id), q = compra[id];
      return `<button type="button" class="dp-it ${selP === id ? 'sel' : ''} ${lib ? '' : 'trav'} ${na || !lib ? '' : 'fora'}" data-sel="${id}" aria-label="${esc(p.nome)}">
        <span class="dp-img"><img src="${icoP(id)}" alt="">${q ? `<b class="dp-q num">${q}</b>` : ''}${!lib ? '<span class="dp-lock">🔒</span>' : ''}</span>
        <span class="dp-et"><span class="dp-nm">${esc(p.nome)}</span><span class="dp-pr"><b class="num">${custo(id)}</b> ${custo(id) === 1 ? 'conto' : 'contos'}</span></span></button>`;
    };
    // produto em destaque
    let foco = '';
    if (selP) {
      const id = selP, p = PROD[id], lib = liberado(id), na = !!vagaDe(id), pr = S.preco[id], luc = pr - custo(id), tem = S.prat[id] + S.estoque[id], trav = travDe(p.cat);
      const r = pr / p.justo, etq = r > 1.15 ? 'caro' : r < 0.95 ? 'barato' : 'justo', ont = (S.ontem.vendas || {})[id];
      let acao;
      if (!lib) acao = `<p class="dp-trava"><img src="${icoM(precisaDe(id))}" alt="">Libera de noite com <b>${MAQ[precisaDe(id)].nome}</b> (${MAQ[precisaDe(id)].custo} contos).</p>`;
      else if (!na) { const v = livreCat(p.cat); acao = v ? `<button type="button" class="dp-grande verde" data-poe="${id}">Pôr na loja</button><p class="dp-obs">Tem um lugar vazio no corredor.</p>` : `<p class="dp-obs">A loja não tem lugar livre ${CATS[p.cat].onde === 'estante' ? 'na estante' : 'no ' + CATS[p.cat].onde}. ${trav.length ? 'Compre de noite: ' + trav.map(m => m === 'casa' ? 'a casa do lado' : MAQ[m] ? MAQ[m].nome : '').filter(Boolean).join(' ou ') + '.' : 'Tire outro produto para abrir espaço.'}</p>`; }
      else { const q = compra[id]; acao = `<div class="dp-pedir"><div class="dp-qtd"><button type="button" class="dp-bt" data-c="${id}" data-d="-1" aria-label="menos">−</button><span class="dp-qn"><b class="num">${q}</b><small>${q === 1 ? 'unidade' : 'unidades'}</small></span><button type="button" class="dp-bt mais" data-c="${id}" data-d="1" aria-label="mais">+</button><button type="button" class="dp-bt cinco" data-c="${id}" data-d="5" aria-label="mais cinco">+5</button></div>
        <p class="dp-resumo">${q ? `Custa <b class="num">${q * custo(id)}</b> hoje · se vender tudo, lucra <b class="num ${luc > 0 ? 'pos' : 'neg'}">${luc > 0 ? '+' : ''}${q * luc}</b>` : 'Quantos você leva?'}</p></div>`; }
      if (CEL.on()) {
        const q = compra[id];
        const acaoC = !lib || !na ? acao : `<span class="dp-rot">Levar</span><div class="dp-qtd"><button type="button" class="dp-bt" data-c="${id}" data-d="-1" aria-label="menos">−</button><span class="dp-qn"><b class="num">${q}</b><small>${q === 1 ? 'unidade' : 'unidades'}</small></span><button type="button" class="dp-bt mais" data-c="${id}" data-d="1" aria-label="mais">+</button></div>${q ? `<p class="dp-resumo">Custa <b class="num">${q * custo(id)}</b> · se vender tudo, lucra <b class="num ${luc > 0 ? 'pos' : 'neg'}">${luc > 0 ? '+' : ''}${q * luc}</b></p>` : `<p class="dp-resumo">Toque no + ou segure para levar vários.</p>`}`;
        foco = `<section class="dp-foco dp-foco-cel" style="--c:${p.cor[0]}"><h3>${esc(p.nome)}</h3>
          ${lib ? `<p class="dp-meta"><b>${tem}</b> de ${dep()} na loja e no depósito${p.perece ? ' · <span class="per">estraga de noite</span>' : ''}</p>` : ''}
          <div class="dp-conta"><div><b class="num">${custo(id)}</b><small>compra</small></div><i aria-hidden="true">→</i><div><b class="num">${pr}</b><small>venda</small></div><i aria-hidden="true">=</i><div class="${luc > 0 ? 'pos' : 'neg'}"><b class="num">${luc > 0 ? '+' : ''}${luc}</b><small>lucro</small></div></div>
          ${na && lib ? `<span class="dp-rot">Preço de venda</span>${etiqueta(pr, etq, `data-p="${id}" data-d="-1"`, `data-p="${id}" data-d="1"`)}` : ''}
          <div class="dp-acao">${acaoC}</div></section>`;
      } else
      foco = `<section class="dp-foco" style="--c:${p.cor[0]}">
        <div class="dp-fimg"><img src="${icoP(id)}" alt=""></div>
        <div class="dp-ftxt"><h3>${esc(p.nome)} <small>${esc(p.un)}</small></h3>
          <p class="dp-meta">${lib ? `Na loja e no depósito: <b>${tem}</b> de ${dep()}${ont ? ` · ontem vendeu <b>${ont}</b>` : ''}${p.perece ? ' · <span class="per">estraga de noite</span>' : ''}` : ''}</p>${na && p.cat !== 'lanche' ? `<button type="button" class="dp-tira" data-tira="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Tirar da loja</button>` : ''}</div>
        <div class="dp-tres">
          <div class="dp-n compra"><small>Preço de compra</small><b class="num">${custo(id)}</b><span>${custo(id) === 1 ? 'conto' : 'contos'}</span></div>
          <div class="dp-n venda"><small>Preço de venda</small>${na && lib ? `<div class="dp-vp"><button type="button" class="dp-pm" data-p="${id}" data-d="-1" aria-label="baixar preço">−</button><b class="num">${pr}</b><button type="button" class="dp-pm" data-p="${id}" data-d="1" aria-label="subir preço">+</button></div>` : `<b class="num">${pr}</b>`}${na && lib ? `<span class="dp-etq ${etq}">${etq === 'caro' ? 'caro pro povo' : etq === 'barato' ? 'baratinho' : 'preço justo'}</span>` : `<span>${pr === 1 ? 'conto' : 'contos'}</span>`}</div>
          <div class="dp-n lucro ${luc > 0 ? 'pos' : 'neg'}"><small>Lucro</small><b class="num">${luc > 0 ? '+' : ''}${luc}</b><span>por unidade</span></div>
        </div>
        <div class="dp-acao">          ${acao}</div></section>`;
    }
    // caderneta e caixote
    const itens = ORDEM.filter(k => compra[k]);
    const cad = itens.map(k => `<li><button type="button" class="cd-lixo" data-lixo="${k}" aria-label="Tirar ${esc(PROD[k].nome)} da compra" title="Tirar da compra"></button><span>${compra[k]} ${esc(PROD[k].nome.toLowerCase())}</span><b class="num">${compra[k] * custo(k)}</b></li>`).join('');
    const esteira = itens.map((k, n) => `<span class="et-it" style="--i:${n}" data-k="${k}"><img src="${icoP(k)}" alt=""><b class="num">${compra[k]}</b></span>`).join('');
    const ca = h.carta && CARTAS.find(c => c.id === h.carta.id);
    const tiraC = selP && CEL.on() && vagaDe(selP) && PROD[selP].cat !== 'lanche' ? `<button type="button" class="dp-tira-l" data-tira="${selP}">Tirar da loja</button>` : '';
    const modalH = foco ? `<div class="dp-modal" data-fecha="1"><div class="dp-mcx" role="dialog" aria-modal="true" aria-label="${esc(PROD[selP].nome)}"><button type="button" class="dp-x" data-fecha="1" aria-label="Fechar">${CEL.on() ? '✕' : '×'}</button>${foco}<button type="button" class="prim dp-ok" data-fecha="1">${compra[selP] ? 'Pôr no carrinho e voltar' : 'Voltar às prateleiras'}</button>${tiraC}</div></div>` : '';
    if (CEL.on()) {
      // celular: tela cheia. Corredores numa faixa, prateleira do corredor em grade de 3, caderneta numa barra fixa, "Abrir" no rodapé
      const nIt = itens.reduce((a, k) => a + compra[k], 0);
      abre(`<div class="dp dp-cel" aria-label="Atacado do Seu Damião">
        <header class="dp-ct"><h2>Atacado do Seu Damião</h2><p class="cel-fala"><b>Seu Damião:</b> ${esc(falaDamiao(tot))}</p></header>
        <nav class="dp-cats" role="tablist" aria-label="Corredores">${corrs.map(c => `<button type="button" role="tab" data-corn="${c}" aria-selected="${c === corredor}"><img src="${icoP(ICC[c])}" alt=""><span>${CATS[c].nome}</span></button>`).join('')}</nav>
        <section class="dp-c dp-c1" aria-label="${CATS[corredor].nome}"><header class="dp-ch">${lugaresDe(corredor)}</header><div class="dp-tab">${prodsDe(corredor).map(item).join('')}</div></section>
        <button type="button" class="dp-cadbar" data-cad="1"><span><b>Caderneta</b> · ${nIt ? `${nIt} ${nIt === 1 ? 'item' : 'itens'} · <b class="num">${tot}</b> contos` : 'nada anotado'}</span><span>sobra <b class="num ${sobra < CONTA ? 'neg' : ''}">${sobra}</b> ›</span></button>
        <footer class="cel-pe"><button type="button" class="prim cel-acao" id="bAbre">${itens.length ? `Abrir ${ehBarraca() ? 'a barraca' : 'a bodega'} · ${tot} contos` : `Abrir sem comprar nada`}</button></footer>
        ${modalH}</div>`, selP ? '.dp-modal .dp-bt.mais, .dp-modal .dp-ok' : '#nada');
      painel.classList.add('dp-painel');
      painel.querySelector('.dp-cadbar').onclick = ev => {
        ev.stopPropagation();
        CEL.janela('Caderneta', `<div class="dp-cad"><p class="cd-l"><span>Tenho no banco</span><b class="num">${Math.round(S.caixa)}</b></p>
            ${cad ? `<ul>${cad}</ul>` : '<p class="cd-vazio">nada anotado ainda</p>'}
            <p class="cd-l menos"><span>Vou gastar</span><b class="num">− ${tot}</b></p>
            <p class="cd-l sobra ${sobra < CONTA ? 'alerta' : ''}"><span>Vai sobrar</span><b class="num">${sobra}</b></p>
            <p class="cd-al">${sobra < CONTA ? `faltam ${CONTA - sobra} pro aluguel de domingo` : 'aluguel de domingo garantido ✓'}</p></div>`,
          { cls: 'cj-cad', clique: e2 => { const l = e2.target.closest('[data-lixo]'); if (!l) return; compra[l.dataset.lixo] = 0; SOM.fx('clique'); CEL.fechaJanela(); desenhaPreparo(); painel.querySelector('.dp-cadbar').click(); } });
      };
    } else
    abre(`<div class="dp" aria-label="Atacado do Seu Damião">
      <header class="dp-top"><div class="dp-placa"><small>Atacado do</small><b>Seu Damião</b></div>
        <p class="dp-jornal"><span>${{ sol: '☀', nublado: '☁', chuva: '☂' }[h.prev] || '☁'} ${prev}</span>${ehBarraca() && h.mare ? `<span>🌊 Maré alta ${h.mare}h–${h.mare + 2}h</span>` : ''}<span>📰 ${esc(h.nota)}</span>${ca ? `<span>📜 ${esc(ca.titulo)}</span>` : ''}</p></header>
      <div class="dp-corpo">
        <div class="dp-loja">
          <div class="dp-corrs" style="--cols:${dpCols(corrs.length)}">${corrs.map((c, j) => `<section class="dp-c" aria-label="${CATS[c].nome}"${j === corrs.length - 1 && corrs.length % dpCols(corrs.length) ? ` style="grid-column:span ${dpCols(corrs.length) - corrs.length % dpCols(corrs.length) + 1}"` : ''}>
            <header class="dp-ch"><img src="${icoP(ICC[c])}" alt=""><b>${CATS[c].nome}</b>${lugaresDe(c)}</header>
            <div class="dp-estante"><div class="dp-tab">${prodsDe(c).map(item).join('')}</div></div></section>`).join('')}</div>
        </div>
        <aside class="dp-balcao">
          <div class="dp-seu"><img src="${avatarDamiao()}" alt="Seu Damião"><p class="dp-bal">${esc(falaDamiao(tot))}</p></div>
          <div class="dp-cad">
            <h4>Caderneta</h4>
            <p class="cd-l"><span>Tenho no banco</span><b class="num">${Math.round(S.caixa)}</b></p>
            ${cad ? `<ul>${cad}</ul>` : '<p class="cd-vazio">nada anotado ainda</p>'}
            <p class="cd-l menos"><span>Vou gastar</span><b class="num">− ${tot}</b></p>
            <p class="cd-l sobra ${sobra < CONTA ? 'alerta' : ''}"><span>Vai sobrar</span><b class="num">${sobra}</b></p>
            <p class="cd-al">${sobra < CONTA ? `faltam ${CONTA - sobra} pro aluguel de domingo` : 'aluguel de domingo garantido ✓'}</p>
          </div>
          <div class="dp-esteira ${itens.length ? '' : 'vazia'}" aria-hidden="true"><div class="et-fila">${esteira || '<em>a esteira tá vazia</em>'}</div><div class="et-borr"><span class="dp-cx"></span></div></div>
          <button type="button" class="prim dp-abre" id="bAbre">${itens.length ? `Fechar a conta · ${tot} contos` : 'Abrir sem comprar nada'}</button>
        </aside>
      </div>${modalH}</div>`, painel.hidden ? '#bAbre' : (selP ? '.dp-modal .dp-bt.mais, .dp-modal .dp-ok' : '#nada'));
    if (rolouDp) painel.scrollTop = y0Dp;
    painel.classList.add('dp-painel'); encaixa();
    painel.onkeydown = ev => { if (ev.key === 'Escape' && selP) { selP = null; desenhaPreparo(); return; } if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { const bt = painel.querySelector(`[data-cor="${ev.key === 'ArrowRight' ? 1 : -1}"]:not([disabled])`); if (bt) { ev.preventDefault(); bt.click(); } } };
    efeitoFoco();
    painel.onclick = ev => {
      if (ev.target.classList.contains('dp-modal')) { selP = null; SOM.fx('clique'); desenhaPreparo(); return; }
      const b = ev.target.closest('button'); if (!b) return; ultFx = null;
      if (b.dataset.fecha) { const k = selP; selP = null; SOM.fx(compra[k] ? 'moeda' : 'clique'); desenhaPreparo(); const f = k && painel.querySelector(`[data-sel="${k}"]`); if (f) f.focus({ preventScroll: true }); return; }
      if (b.dataset.sel) { selP = b.dataset.sel; ultFx = { t: 'sel' }; SOM.fx('clique'); }
      else if (b.dataset.cor) { corredor = corrs[clamp(ci + +b.dataset.cor, 0, corrs.length - 1)]; selP = null; }
      else if (b.dataset.corn) { corredor = b.dataset.corn; selP = null; }
      else if (b.dataset.poe) { poeNaLoja(b.dataset.poe); invalidar(); }
      else if (b.dataset.lixo) { const k = b.dataset.lixo, li = b.closest('li'); SOM.fx('clique'); if (li && !reduz && !OPC.calmo) { li.classList.add('sai'); painel.querySelector(`.et-it[data-k="${k}"]`)?.classList.add('sai'); setTimeout(() => { compra[k] = 0; desenhaPreparo(); }, 260); return; } compra[k] = 0; }
      else if (b.dataset.tira) { compra[b.dataset.tira] = 0; tiraDaLoja(b.dataset.tira); }
      else if (b.dataset.c) {
        const k = b.dataset.c; let d = +b.dataset.d;
        if (d > 0) d = Math.min(d, dep() - S.estoque[k] - S.prat[k] - compra[k], Math.floor((S.caixa - tot) / custo(k)));
        const n = compra[k] + d;
        if (d === 0 || n < 0) { bate(b, 'nao'); SOM.fx('erro'); return; }
        ultFx = { t: 'c', d, v: d * custo(k), k }; compra[k] = n; if (d > 0) { SOM.fx('moeda'); voa(centro(painel.querySelector('.dp-fimg img')), centro(painel.querySelector('.dp-cx') || painel.querySelector('.dp-cadbar')), `<img src="${icoP(k)}" alt="" style="width:40px;height:40px;image-rendering:pixelated">`, 0, 'pc-voo'); }
      } else if (b.dataset.p) {
        const k = b.dataset.p, n = S.preco[k] + +b.dataset.d;
        if (n < 1 || n > PROD[k].justo * 2) return;
        ultFx = { t: 'p', d: +b.dataset.d, sinal: Math.sign(S.preco[k] - custo(k)) !== Math.sign(n - custo(k)) }; S.preco[k] = n;
      } else if (b.id === 'bAbre') {
        for (const k of ORDEM) { S.estoque[k] += compra[k]; S.caixa -= compra[k] * custo(k); S.st.compras += compra[k] * custo(k); }
        if (cartaEf('gratis', 0) && S.st.compras > 0) { const g = Math.min(cartaEf('gratis', 0), S.st.compras); S.caixa += g; S.st.compras -= g; avisoFolheto = `A jangada pagou ${g} contos do seu atacado.`; }
        for (const k of naLoja()) { const q = Math.min(S.estoque[k], PRAT - S.prat[k]); S.estoque[k] -= q; S.prat[k] += q; }
        painel.onclick = null; painel.onkeydown = null; selP = null;
        const vai = () => { painel.classList.remove('dp-painel'); abreDia(); };
        const its = [...painel.querySelectorAll('.et-it')];
        if (!its.length || reduz || OPC.calmo) { vai(); return; }
        b.disabled = true; b.textContent = 'Somando…'; painel.querySelector('.dp-esteira').classList.add('roda');
        const bal = painel.querySelector('.dp-bal'), lis = [...painel.querySelectorAll('.dp-cad li')];
        its.forEach((el, i) => setTimeout(() => { el.classList.add('passa'); lis[i]?.classList.add('ok'); SOM.fx('bip'); }, 250 + i * 260));
        const fim = 250 + its.length * 260 + 250;
        setTimeout(() => { SOM.fx('venda'); painel.querySelector('.dp-cad').classList.add('pago'); if (bal) { bal.textContent = pick(['Tá pago! Vá com Deus e venda tudo!', 'Conta fechada! Bom dia de venda, viu?', 'Pago e anotado. Até amanhã cedinho!']); bate(bal, 'pula'); } b.textContent = 'Pago ✓'; }, fim);
        setTimeout(vai, fim + 1100); return;
      } else return;
      const sel = b.dataset.sel ? `[data-sel="${b.dataset.sel}"]` : b.dataset.c ? `[data-c="${b.dataset.c}"][data-d="${b.dataset.d}"]` : b.dataset.cor ? `[data-cor="${b.dataset.cor}"]` : '';
      // v88: mexer na quantidade/preço com a janela aberta não pode dar pulo: guarda as rolagens e não repete a entrada da janela
      const fica = !!(selP && b.closest('.dp-modal')), rol = fica ? guardaRol() : null;
      desenhaPreparo(); if (fica) { painel.querySelector('.dp-modal')?.classList.add('fixo'); voltaRol(rol); }
      const f = sel && painel.querySelector('button' + sel); if (f) f.focus({ preventScroll: true });
    };
    // segurar o + (ou o −) repete devagar e vai acelerando
    painel.onpointerdown = ev => {
      const b = ev.target.closest('.dp-modal button[data-c], .dp-modal button[data-p]'); if (!b) return;
      const sel = b.dataset.c ? `[data-c="${b.dataset.c}"][data-d="${b.dataset.d}"]` : `[data-p="${b.dataset.p}"][data-d="${b.dataset.d}"]`;
      let n = 0, t = setTimeout(function vai() { const nb = painel.querySelector('.dp-modal button' + sel); if (!nb || nb.disabled) return para(); nb.click(); n++; t = setTimeout(vai, Math.max(70, 220 - n * 18)); }, 420);
      const para = () => { clearTimeout(t); removeEventListener('pointerup', para); removeEventListener('pointercancel', para); };
      addEventListener('pointerup', para); addEventListener('pointercancel', para);
    };
    hud();
  }
  const guardaRol = () => [painel, ...painel.querySelectorAll('*')].filter(e => e.scrollTop || e.scrollLeft).map(e => [e === painel ? null : e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : null, e.scrollTop, e.scrollLeft, e === painel]);
  const voltaRol = l => { for (const [sel, t, lf, raiz] of l) { const e = raiz ? painel : sel && painel.querySelector(sel); if (e) { e.scrollTop = t; e.scrollLeft = lf; } } };
  let ultFx = null;
  function efeitoFoco() {
    const f = ultFx; ultFx = null; if (!f || reduz || OPC.calmo) return;
    const q = sel => painel.querySelector(sel);
    if (f.t === 'sel') { bate(q('.dp-foco'), 'entra'); [...painel.querySelectorAll('.dp-n')].forEach((el, i) => { el.style.animationDelay = i * 70 + 'ms'; bate(el, 'sobe'); }); }
    if (f.t === 'c') {
      bate(q('.dp-qn b'), 'pula'); bate(q(`.et-it[data-k="${f.k}"]`), 'pula'); bate(q('.cd-l.menos b'), 'pula'); bate(q('.dp-bal'), 'pula');
      const a = q('.dp-n.compra'); if (a && f.d > 0) { const r = a.getBoundingClientRect(), t = document.createElement('span'); t.className = 'dp-flutua'; t.textContent = '− ' + f.v; t.style.left = r.left + r.width / 2 + 'px'; t.style.top = r.top + 'px'; document.body.appendChild(t); setTimeout(() => t.remove(), 900); }
    }
    if (f.t === 'p') { bate(q('.dp-vp b'), f.d > 0 ? 'sobe1' : 'desce1'); bate(q('.dp-n.lucro'), f.sinal ? 'treme' : 'brilha'); bate(q('.dp-n.venda .dp-etq'), 'pula'); }
  }
  let AV_DAM = null;
  function avatarDamiao() {
    if (AV_DAM) return AV_DAM;
    return (AV_DAM = retratoURL(DAMIAO, '+x', 5));
  }

  // inauguração: o que foi comprado na noite chega de manhã, um de cada vez, com fita para cortar
  function palmas() {
    const quem = clientes.concat(passantes).filter(e => e.estado !== 'saindo').slice(0, 4);
    quem.forEach((e, j) => setTimeout(() => { flutua(e, pick(['👏 Arretado!', '👏👏', 'Ôxe, que beleza!', '👏 Ficou bonito!']), 'bom'); }, j * 220));
  }
  function inaugura() {
    const lista = (S.inaugurar || []).slice(); S.inaugurar = [];
    if (!lista.length || fase !== 'expediente') return;
    evento = { inaug: true };
    const box = el('div'); box.id = 'inaug'; $('#palco').append(box);
    let k = 0;
    const prox = () => {
      if (k >= lista.length) { box.remove(); evento = null; hud(); return; }
      const id = lista[k++], v = VMEL[id] || ['Chegou na loja!', ''];
      box.innerHTML = `<div class="ia-card"><p class="ia-cab"><span>Inauguração</span><span>${k} de ${lista.length}</span></p>
        <div class="ia-foto"><img src="${icoMel(id)}" alt=""><i class="ia-fita"><b></b><b></b></i></div>
        <h3>${esc(nomeMel(id))}</h3><p class="ia-v">${v[0]}<br>${v[1]}</p>
        <div class="ia-bts"><button type="button" class="ia-corta">✂ Cortar a fita</button><button type="button" class="ia-pula">${lista.length - k ? 'Pular todas' : 'Pular'}</button></div></div>`;
      SOM.fx('carrinho');
      const corta = box.querySelector('.ia-corta');
      corta.onclick = () => {
        corta.disabled = true; box.classList.add('cortou'); SOM.fx('whoosh');
        if (!reduz && !OPC.calmo) confete0({ __tela: centro(box.querySelector('.ia-foto')) }, 28);
        if (!SOM.amostra('festa', { vol: 0.8 })) SOM.fx('zabumba'); setTimeout(() => SOM.fx('assobio'), 300); palmas();
        setTimeout(() => { box.classList.remove('cortou'); prox(); }, 1800);
      };
      box.querySelector('.ia-pula').onclick = () => { k = lista.length; prox(); };
      corta.focus();
    };
    recado('Mainha', lista.length > 1 ? 'Chegou tudo o que você comprou ontem! Bora inaugurar.' : 'Chegou o que você comprou ontem! Corta a fita.');
    prox();
  }

  // 3) expediente
  function abreDia() {
    fecha(); fase = 'expediente'; geraChegadas(); pausado = false; SOM.fx('galo');
    if (S.inaugurar && S.inaugurar.length) setTimeout(inaugura, 900);
    if (S.dia === 1 && !(META.ens && META.ens.troco)) recado('Painho', 'Primeiro dia! Eu te explico cada coisa na hora em que ela acontecer.');
    const ca = S.hoje.carta && CARTAS.find(c => c.id === S.hoje.carta.id);
    if (ehBarraca() && S.hoje.mare) recado('Jornal', `Maré alta das ${S.hoje.mare}h às ${S.hoje.mare + 2}h: a faixa de areia some e o movimento cai.`);
    if (ca) recado('Cordel', ca.ruim ? `${ca.titulo}: ${ca.bom.toLowerCase()}, mas ${ca.ruim.toLowerCase()}.` : `${ca.titulo}: ${ca.bom.toLowerCase()}.`);
    if (avisoFolheto) { recado('Cordel', avisoFolheto); avisoFolheto = null; }
    if (cartaEf('clima', '') === 'chuva') S.hoje.chove = true;
    if (cartaEf('abre', 0)) { S.min = cartaEf('abre', 0) * 60; S.chegadas = S.chegadas.filter(c => c.t >= S.min); }
    if (S.dif && S.dif.folga) recado('Mainha', 'Ontem foi puxado. Hoje o movimento vem mais calmo, pra você respirar.');
    if (S.hoje.atacarejo) { S.min = Math.max(S.min, 7 * 60); S.chegadas = S.chegadas.filter(c => c.t >= S.min); recado('Mainha', 'Voltou do atacarejo! Abrimos uma hora mais tarde, mas a compra saiu barata.'); }
    if (S.hoje.conc && S.dia > 1) recado('Painho', 'Os Parceiros estão com ' + PROD[S.hoje.conc].nome.toLowerCase() + ' em promoção hoje. Vai sair menos aqui.');
    agendaPedidos(); S.gaveta1 = 10; S.combo = 0; sorteiaMetas(); sorteiaMomentos(); moAtivo = null;
    { const mx = cartaEf('metaExtra', null), x = cartaEf('metasX', 1);
      if (mx) S.metas.push({ k: 'vende', id: mx.id, n: mx.n, txt: `Folheto: vender ${mx.n} ${PROD[mx.id].nome.toLowerCase()}`, ico: mx.id, premio: mx.premio, feito: false, extra: true });
      if (x !== 1) S.metas.forEach(m => { if (!m.extra) m.premio *= x; }); }
    desenhaMetas();
    desenhaCaixa();
    const ABRE = {
      1: ['Painho', ehBarraca() ? 'Hoje é só caixa e isopor: cobra, dá o troco e repõe o que acabar.' : 'Hoje é só caixa e prateleira: cobra, dá o troco e repõe o que acabar.'],
      2: ['Mainha', 'Novidade: hoje tem fiado, pechincha e o celular do iVexadin vai tocar.'],
      3: ['Painho', 'Agora é contigo! Experimenta pôr um cavalete de promoção na calçada: clica num produto e em "Pôr".']
    }[S.dia];
    if (ABRE) recado(ABRE[0], ABRE[1]);
    desenhaFaixa();
    hud();
  }

  // 4) fechamento
  function fechaDia() {
    if (moAtivo) moSai(moAtivo, null);
    fase = 'fecha'; desenhaEnc(true); clientes.concat(passantes).forEach(limpa); clientes = []; passantes = []; fila = []; fechaCaixa(); aberto = null; S.promos = []; placas.forEach(p => { p.hidden = true; p.dataset.id = ''; }); S.ped = null; S.pedidos = null; desenhaCel(); desenhaFaixa();
    META.vida.dias++; META.vida.atend += S.st.atendidos; META.vida.trocos += S.st.trocoCerto || 0; S.mainha = aprendeMainha(); S.calmaAte = null;
    confereMetas(true); const eraAntes = eraDe(S.acum || 0); S.acum = (S.acum || 0) + S.st.receita;
    if (eraDe(S.acum) !== eraAntes) S.novaEra = eraDe(S.acum).id;
    const st = S.st, perdas = ORDEM.filter(k => PROD[k].perece && S.estoque[k] + S.prat[k]).map(k => [k, S.estoque[k] + S.prat[k]]);
    const paoPerdido = perdas.reduce((a, [, n]) => a + n, 0), perdaValor = perdas.reduce((a, [k, n]) => a + n * custo(k), 0);
    for (const [k] of perdas) { S.estoque[k] = 0; S.prat[k] = 0; }
    if (ehBarraca()) { st.gelo = GELO[S.hoje.clima] || 10; S.caixa -= st.gelo; st.compras += st.gelo; }
    st.salario = (S.equipe || []).reduce((a, f) => a + Math.round(f.sal), 0); if (st.salario) { S.caixa -= st.salario; st.compras += st.salario; }
    st.ponto2 = rodaPonto2();
    if (cartaEf('diaria', 0)) { S.caixa -= cartaEf('diaria', 0); st.compras += cartaEf('diaria', 0); }
    if (st.cartao && cartaEf('taxa', S.up.maquininha ? 0.03 : 0)) { const tx = Math.round(st.cartao * cartaEf('taxa', S.up.maquininha ? 0.03 : 0)); S.caixa -= tx; st.receita -= tx; }
    if (cartaEf('fiscal', false)) { if (!st.acabou && !Object.keys(S.faltou).length) { mudaFama(8); avisoFolheto = 'O fiscal saiu satisfeito: nada faltou na prateleira. +8 de fama.'; } else { S.caixa -= 15; st.compras += 15; avisoFolheto = 'O fiscal achou prateleira vazia e passou uma multa de 15 contos.'; } }
    { const mx = cartaEf('metaExtra', null); if (mx && mx.falha && S.metas) { const m = S.metas.find(q => q.extra); if (m && !m.feito) { mudaFama(mx.falha); avisoFolheto = `A encomenda do folheto não saiu: ${mx.falha} de fama.`; } } }
    const lucro = st.receita - st.compras;
    S.ontem = { vendas: st.vendas, querem: S.querem };
    S.hist.push({ saldo: Math.round(S.caixa), atend: st.atendidos, dia: S.dia, data: S.data, ds: diaSemana(), receita: st.receita, compras: st.compras, gelo: st.gelo || 0, salario: st.salario || 0, ponto2: st.ponto2 ? st.ponto2.lucro : 0, fiado: st.pendurado, gastos: 0, recebido: 0, lucro, vendas: st.vendas, lucroP: st.lucro, querem: S.querem });
    let v = 'morno';
    if (lucro < 0) v = 'prejuizo';
    if (lucro > 50) v = 'bom';
    if (paoPerdido >= 3) v = 'pao';
    if (st.pendurado > Math.max(20, st.receita * 0.3)) v = 'fiado';
    if (st.acabou >= 3) v = 'acabou';
    if (st.caro >= 3) v = 'caro';
    if (st.demora >= 3) v = 'demora';
    const perdidos = st.demora + st.caro + st.acabou + st.lotado;
    S.fech = {
      atend: st.atendidos, embora: { demora: st.demora, caro: st.caro, acabou: st.acabou, lotado: st.lotado }, perdidos,
      perdas, perdaValor, faltou: Object.entries(S.faltou).sort((a, b) => b[1] - a[1]).slice(0, 4), querem: Object.entries(S.querem).sort((a, b) => b[1] - a[1]).slice(0, 4),
      app: st.app && (st.app.feitos || st.app.perdidos) ? { feitos: st.app.feitos, perdidos: st.app.perdidos, ganho: st.app.ganho } : null,
      metas: S.metas ? S.metas.filter(m => m.feito).length : null, trocoCerto: st.trocoCerto || 0, comboMax: st.comboMax || 0, gorjeta: st.gorjeta || 0, trocoErrado: st.trocoErrado || 0,
      figs: (S.figsHoje || []).slice(), verso: v,
      sol: ehBarraca() && S.up.guardasol ? { renda: st.sol || 0, clima: S.hoje.clima, choveu: !!S.hoje.chove } : null,
      ponto2: st.ponto2 || null, equipe: equipe.map(F => ({ nome: F.nome, sal: F.sal, feitos: F.dia || 0 }))
    };
    noite();
    hud();
  }

  // 5) noite de dono: banco, loja, bairro e caderninho
  let celebrar = null, feitoCaderno = {}, avisos = [], abaNoite = 'dia', bairroSel = null, olhando = false;
  function noite() {
    fase = 'noite'; feitoCaderno = {}; avisos = []; abaNoite = 'dia'; bairroSel = null; S.acaoBairro = null; S.compradas = [];
    const h = S.hist[S.hist.length - 1];
    for (const d of S.caderno) {
      d.dias++;
      if (Math.random() < d.conf * 0.35) { S.caixa += d.valor; h.recebido += d.valor; avisos.push(`${d.nome} passou e pagou ${d.valor} contos do caderno.`); d.pago = true; }
    }
    S.caderno = S.caderno.filter(d => !d.pago);
    if (avisoFolheto) { avisos.push(avisoFolheto); avisoFolheto = null; }
    const disp = naLoja();
    S.amanha.conc = Math.random() < 0.6 ? pick(disp) : null;
    S.amanha.real = Math.random() < 0.55 ? 'sol' : Math.random() < 0.6 ? 'nublado' : 'chuva';
    S.amanha.prev = Math.random() < 0.8 ? S.amanha.real : pick(['sol', 'nublado', 'chuva'].filter(c => c !== S.amanha.real));
    S.figsHoje = [];
    for (const x of S.mainha || []) avisos.push(`Mainha ensinou: "${x.dito}" ${x.efeito} Vale para sempre, em toda partida.`);
    S.mainha = null;
    if (S.novaEra) { const e = ERAS.find(x => x.id === S.novaEra); avisos.unshift(`Vixe! A loja virou ${e.nome}! Agora dá para pensar em ${e.libera}.`); S.novaEra = null; setTimeout(() => { for (let i = 0; i < 3; i++) setTimeout(() => confete(J, 30), i * 300); SOM.fx('compra'); }, 300); }
    desenhaNoite(); hud();
  }
  const sinal = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v));
  // ícones simples de traço para a navegação da noite e para as melhorias sem modelo voxel
  const SVGI = {
    dia: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />',
    melhorar: '<path d="M3 10l9-6 9 6M5 10v10h14V10M10 20v-6h4v6" />',
    amanha: '<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.5 9.5l2 2M19.5 9.5l-2 2M7 21h10" />',
    equipe: '<circle cx="8" cy="7" r="3" /><circle cx="17" cy="8" r="2.5" /><path d="M2.5 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6M14 14.5c.9-.3 1.9-.5 3-.5 2.8 0 4.5 2.2 4.5 5" />',
    bairro: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" />',
    caderno: '<path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2zM6 17h13M10 7h5M10 11h5" />',
    album: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />',
    ventilador: '<circle cx="12" cy="10" r="2" /><path d="M12 8c0-4 4-5 5-3s-3 4-5 3M14 11c3 2 3 6 1 6s-3-4-1-6M10 10c-3 2-7 0-6-2s5-1 6 2M12 12v8M8 21h8" />',
    registradora: '<path d="M4 20h16l-2-9H6zM8 11V6h8v5M10 8h4M8 15h2M12 15h2M16 15h0" />',
    radio: '<path d="M4 9h16v11H4zM6 9l12-5M8 12h3M8 15h3" /><circle cx="15.5" cy="14.5" r="2.5" />',
    pintura: '<path d="M4 4h12v5H4zM16 6h3v6h-8v3M10 15h2v6h-2z" />',
    plantas: '<path d="M8 15h8l-1 6H9zM12 15V9M12 11c-3 0-5-2-5-5 3 0 5 2 5 5zM12 9c0-3 2-5 5-5 0 3-2 5-5 5z" />',
    formica: '<path d="M2 9h20v3H2zM4 12v8M20 12v8M4 16h16" />',
    cadeiras: '<path d="M7 3v10h9M7 13l-1 8M16 13l1 8M7 8h8" />',
    letreiro: '<path d="M3 5h18v9H3zM8 14l-2 6M16 14l2 6M7 9h10" />'
  };
  const svgI = (k, cls) => `<svg class="${cls || 'svi'}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SVGI[k] || SVGI.melhorar}</svg>`;
  const ABAS_N = [['dia', 'Como foi o dia'], ['melhorar', 'Melhorar a loja'], ['equipe', 'Equipe'], ['bairro', 'Bairro'], ['caderno', 'Caderninho'], ['album', 'Álbum']];
  const contasDia = () => {
    const h = S.hist[S.hist.length - 1];
    const p2 = h.ponto2 || 0, entrou = h.receita + h.recebido + Math.max(0, p2), saiu = h.compras + Math.max(0, -p2);
    return { h, entrou, saiu, lucro: entrou - saiu };
  };
  const melhoriasTodas = () => {
    const l = Object.entries(MAQ).map(([m, q]) => ({ id: m, k: 'maq', custo: q.custo, tem: !!S.up[m] }));
    for (const m of MEL()) l.push({ id: m.id, k: m.tipo, custo: m.custo, tem: !!S.up[m.id] });
    if (!ehBarraca()) l.push({ id: 'casa', k: 'reforma', custo: CASA, tem: !!S.up.casa });
    return l;
  };
  function statusAba(id) {
    if (id === 'dia') { const { lucro } = contasDia(); return [`${sinal(lucro)} contos`, lucro < 0 ? 'neg' : 'pos']; }
    if (id === 'melhorar') { const n = melhoriasTodas().filter(m => !m.tem && m.custo <= S.caixa).length; return [n ? `${n} ${n === 1 ? 'cabe' : 'cabem'} no bolso` : 'junte mais um pouco', n ? 'pos' : '']; }
    if (id === 'amanha') { const n = fofocas().length; return [`${n} ${n === 1 ? 'fofoca' : 'fofocas'} do bairro`, n ? 'pos' : '']; }
    if (id === 'equipe') { if (!temEra('mercadinho')) return ['abre no Mercadinho', '']; const n = (S.equipe || []).length, m = maxEquipe(); return [n < m ? `${n} de ${m} · peneira aberta` : `time completo · ${n}`, n < m ? 'pos' : '']; }
    if (id === 'bairro') return [S.acaoBairro ? 'ação de hoje feita' : '1 ação livre hoje', S.acaoBairro ? '' : 'pos'];
    if (id === 'caderno') { const n = S.caderno.filter(d => !d.pago).length; return [n ? `${n} devendo · ${S.caderno.filter(d => !d.pago).reduce((a, d) => a + d.valor, 0)} contos` : 'ninguém devendo', '']; }
    const tot = ALBUM.reduce((a, p) => a + p.figs.length, 0), tem = Object.keys(META.album).length, nv = (S.fech && S.fech.figs.length) || 0;
    return [`${tem} de ${tot}${nv ? ` · +${nv} hoje` : ''}`, nv ? 'pos' : ''];
  }
  const DICA_EMBORA = {
    lotado: 'A loja encheu. Cadeiras na calçada e o ventilador seguram a fila.',
    demora: 'Esperaram demais. Atenda primeiro quem está na fila.',
    acabou: 'A prateleira esvaziou. Compre mais de manhã e reponha durante o dia.',
    caro: 'Acharam caro. Baixe um pouco o preço no atacado amanhã.'
  };
  function abaDia() {
    const { h, entrou, saiu, lucro } = contasDia(), F = S.fech || { embora: {}, perdas: [], faltou: [], querem: [], figs: [] };
    const max = Math.max(1, entrou, saiu);
    const barra = (cls, rot, v, sub) => `<div class="nd-l ${cls}"><span class="nd-rot">${rot}${sub ? `<small>${sub}</small>` : ''}</span><span class="nd-tr"><i style="width:${Math.max(2, v / max * 100)}%"></i></span><b class="num">${v ? (cls === 'saiu' ? '−' : '+') : ''}${Math.round(v)}</b></div>`;
    // campeões
    const lucP = Object.entries(h.lucroP || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const camp = lucP[0];
    const campH = camp ? `<div class="nd-big">${imgP(camp[0], 'gr')}<div><b>${esc(PROD[camp[0]].nome)}</b><span>+${Math.round(camp[1])} contos · ${(h.vendas || {})[camp[0]] || 0} vendidos</span></div></div>
      ${lucP.length > 1 ? `<ul class="nd-mini">${lucP.slice(1, 4).map(([k, v]) => `<li>${imgP(k, 'mini')}<span>${esc(PROD[k].nome)}</span><b class="num">+${Math.round(v)}</b></li>`).join('')}</ul>` : ''}`
      : '<p class="nd-vazio">Nada deu lucro hoje.</p>';
    // o que faltou: primeiro o que acabou na prateleira, depois o que pediram e você não vende
    const falt = F.faltou.map(([k, n]) => [k, n, 'Acabou. Compre mais amanhã cedo.'])
      .concat(F.querem.map(([k, n]) => { const m = precisaDe(k); return [k, n, !liberado(k) ? `Precisa de ${MAQ[m].nome.toLowerCase()}.` : livreCat(PROD[k].cat) ? 'Tem vaga: ponha na loja de manhã.' : `${CATS[PROD[k].cat].onde} cheia.`]; }))
      .filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).slice(0, 3);
    const faltH = falt.length ? `<ul class="nd-falta">${falt.map(([k, n, t]) => `<li>${imgP(k, 'mini')}<span><b>${esc(PROD[k].nome)}</b><small>${esc(t)}</small></span><em class="num">${n}×</em></li>`).join('')}</ul>` : '<p class="nd-vazio">Não faltou nada. Arretado!</p>';
    // quem foi embora
    const E = F.embora || {}, motivos = [['lotado', 'loja cheia'], ['demora', 'demora'], ['acabou', 'faltou'], ['caro', 'preço']].filter(([k]) => E[k]);
    const pior = motivos.slice().sort((a, b) => E[b[0]] - E[a[0]])[0];
    const emboraH = `<div class="nd-num"><b class="num">${F.perdidos || 0}</b><span>de ${(F.atend || 0) + (F.perdidos || 0)} fregueses<br>saíram sem comprar</span></div>
      ${motivos.length ? `<div class="nd-chips">${motivos.map(([k, t]) => `<span class="${pior && pior[0] === k ? 'pior' : ''}">${t} <b class="num">${E[k]}</b></span>`).join('')}</div><p class="nd-dica">${DICA_EMBORA[pior[0]]}</p>` : '<p class="nd-dica">Ninguém foi embora. Freguesia satisfeita.</p>'}`;
    // linha de miudezas
    const mini = [
      [`<b class="num">${F.atend || 0}</b> atendidos`, ''],
      F.trocoCerto ? [`<b class="num">${F.trocoCerto}</b> trocos certos${F.comboMax > 1 ? ` · ${F.comboMax} seguidos` : ''}`, ''] : null,
      F.gorjeta ? [`<b class="num">+${F.gorjeta}</b> de gorjeta`, 'bom'] : null,
      F.sol ? (F.sol.renda ? [`<b class="num">+${F.sol.renda}</b> de aluguel de guarda-sol${F.sol.clima === 'sol' && !F.sol.choveu ? ' (sol o dia todo)' : ''}`, 'bom'] : [`guarda-sóis fechados: ${F.sol.clima === 'chuva' || F.sol.choveu ? 'choveu' : 'ninguém alugou'}`, '']) : null,
      F.metas != null ? [`<b class="num">${F.metas}/3</b> encomendas`, F.metas === 3 ? 'bom' : ''] : null,
      F.app ? [`iVexadin <b class="num">${F.app.feitos}</b> entregue${F.app.feitos === 1 ? '' : 's'}`, ''] : null,
      F.figs.length ? [`<b class="num">+${F.figs.length}</b> figurinha${F.figs.length > 1 ? 's' : ''} no álbum`, 'bom'] : null,
      h.fiado ? [`<b class="num">${h.fiado}</b> contos pendurados`, ''] : null,
      F.perdaValor ? [`<b class="num">${F.perdaValor}</b> contos estragaram (${F.perdas.map(([k, n]) => n + ' ' + esc(PROD[k].nome.toLowerCase())).slice(0, 2).join(', ')}${F.perdas.length > 2 ? '…' : ''})`, 'mau'] : null,
      F.trocoErrado ? [`<b class="num">${F.trocoErrado}</b> trocos errados`, 'mau'] : null
    ].filter(Boolean).map(([t, c]) => `<li class="${c}">${t}</li>`).join('');
    // semana e conta
    const semana = S.hist.filter(x => (x.data != null ? x.data > S.data - 1 - diaSemana() : x.dia > S.dia - 1 - diaSemana()));
    const mx = Math.max(20, ...semana.map(x => Math.abs(x.receita + x.recebido - x.compras)));
    const dias = DIAS.map((nm, i) => { const x = semana.find(q => q.ds === i), v = x ? x.receita + x.recebido - x.compras : null; return `<span class="${v == null ? 'fut' : v < 0 ? 'neg' : ''} ${i === diaSemana() ? 'hoje' : ''}"><i style="height:${v == null ? 4 : Math.max(6, Math.abs(v) / mx * 100)}%"></i><small>${nm.slice(0, 3)}</small></span>`; }).join('');
    const lucroSem = semana.reduce((a, x) => a + x.receita + x.recebido - x.compras, 0), falta = Math.max(0, CONTA - S.caixa), dl = 6 - diaSemana();
    // ----- painel novo (v67): 5 blocos que entram um de cada vez; as contas completas ficam em "Ver as contas"
    const ant = S.hist.length > 1 ? S.hist[S.hist.length - 2] : null, lucroAnt = ant ? ant.receita + (ant.recebido || 0) - ant.compras : null;
    const cmp = lucroAnt == null ? 'primeiro dia de loja aberta' : lucro > lucroAnt ? `▲ ${Math.round(lucro - lucroAnt)} a mais que ontem` : lucro < lucroAnt ? `▼ ${Math.round(lucroAnt - lucro)} a menos que ontem` : 'igualzinho a ontem';
    const humor = lucro < 0 ? 'triste' : lucro > 50 ? 'feliz' : 'normal';
    const reacao = { triste: pick(['Vixe… amanhã a gente recupera.', 'Calma, que dia ruim também passa.']), normal: pick(['Tá bom, tá bom. Dá pra melhorar.', 'Pingou um dinheirinho, graças a Deus.']), feliz: pick(['Eita, que dia arretado!', 'Painho vai até dormir sorrindo!']) }[humor];
    const solR = F.sol ? F.sol.renda : 0, gorj = F.gorjeta || 0;
    const ent = [['venda', 'Vendas no balcão', h.receita - solR, '#3f9a4c'], ['fiado', 'Fiado que voltou', h.recebido || 0, '#2a6fb0'], ['sol', 'Aluguel de guarda-sol', solR, '#f07a2a'], ['ponto2', 'Lucro do outro ponto', Math.max(0, h.ponto2 || 0), '#2a9db0']].filter(x => x[2] > 0);
    const sai = [['atacado', 'Compra no atacado', h.compras - (h.gelo || 0) - (h.salario || 0), '#c8322b'], ['gelo', 'Gelo do isopor', h.gelo || 0, '#3a8fd8'], ['salario', 'Salário da equipe', h.salario || 0, '#8a5a3a'], ['ponto2', 'Prejuízo do outro ponto', Math.max(0, -(h.ponto2 || 0)), '#c8322b']].filter(x => x[2] > 0);
    const ICG = { salario: '👷', ponto2: '🏪', gelo: '🧊', venda: '🛒', fiado: '📒', sol: '⛱️', atacado: '📦', estragou: '🗑️' };
    const tile = ([k, t, v], sinal) => `<li><i aria-hidden="true">${ICG[k]}</i><span>${t}</span><b class="num">${sinal}${Math.round(v)}</b></li>`;
    // freguesia em bonequinhos (cada boneco = 1 freguês; passou de 36, cada boneco vale 2)
    const nAt = F.atend || 0, nEm = F.perdidos || 0, porB = nAt + nEm > 36 ? 2 : 1;
    const PELES = ['#f1c9a5', '#d9a37e', '#b07a56', '#8d5a3b', '#5a3a28'];
    const bon = (n, cls) => Array.from({ length: Math.ceil(n / porB) }, (_, j) => `<i class="pf ${cls}" style="--p:${PELES[(j * 7 + n) % 5]}"></i>`).join('');
    const grupos = motivos.map(([k, t]) => `<span class="pf-g"><span class="pf-row">${bon(E[k], 'cinza')}</span><small>${t} · ${E[k]}</small></span>`).join('');
    // pódio dos que mais deram lucro
    const pod = lucP.slice(0, 3), ordem = [1, 0, 2].filter(j => pod[j]);
    const podH = pod.length ? `<div class="pod">${ordem.map(j => `<div class="pod-c p${j + 1}">${imgP(pod[j][0], j ? 'mini' : 'gr')}<b>${esc(PROD[pod[j][0]].nome)}</b><span class="num">+${Math.round(pod[j][1])}</span><i>${j + 1}º</i></div>`).join('')}</div>` : '<p class="nd-vazio">Nada deu lucro hoje.</p>';
    // a dica: uma só, a mais importante
    const dica = nEm >= 3 && pior ? DICA_EMBORA[pior[0]] : falt.length ? `Faltou ${PROD[falt[0][0]].nome.toLowerCase()}: ${falt[0][2].charAt(0).toLowerCase() + falt[0][2].slice(1)}` : F.perdaValor ? `Estragaram ${F.perdaValor} contos de mercadoria. Compre menos do que não dura.` : lucro < 0 ? 'Gastou mais do que vendeu. Amanhã compre só o que sai.' : 'Dia redondo. Amanhã é repetir a dose.';
    const cofre = Math.max(0, Math.min(1, S.caixa / CONTA));
    const primeiraVez = !F.visto; if (S.fech) S.fech.visto = true;
    if (primeiraVez && !reduz && !OPC.calmo) setTimeout(() => {
      const e = painel.querySelector('.nd2-lucro b'); if (!e) return;
      const alvo = Math.round(lucro), t0 = performance.now(); SOM.fx('moedaRoda');
      const pas = t => { const q = Math.min(1, (t - t0) / 1100), v = Math.round(alvo * (1 - Math.pow(1 - q, 3))); e.textContent = (v > 0 ? '+' : '') + v; if (q < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
      painel.querySelectorAll('.nd2-b').forEach((b, j) => setTimeout(() => SOM.fx(j === 4 ? 'moeda' : 'bip'), 250 + j * 260));
    }, 60);
    const semanaH = proxPasso().passo > 1 ? calendarioH() : `<article class="nd2-b nd2-sem" style="--d:4" data-resumo="${Math.round(S.caixa)} de ${CONTA}" data-big="${falta ? Math.round(falta) : '✓'}" data-sub="${falta ? 'faltam pro aluguel' : 'aluguel garantido'}">
        <h3>A semana</h3>
        <div class="cofre${falta ? '' : ' ok'}"><span class="cofre-pq"><canvas class="cofre-vit" data-vit="porquinho" aria-hidden="true"></canvas></span>
          <div><b class="num">${Math.round(S.caixa)}</b><span>de ${CONTA} pro aluguel de domingo</span><span class="cofre-bar" aria-hidden="true"><i style="width:${Math.round(cofre * 100)}%"></i></span><small class="${falta ? '' : 'ok'}">${falta ? `faltam ${Math.round(falta)} · ${dl ? `${dl} ${dl === 1 ? 'dia' : 'dias'} até domingo` : 'vence amanhã!'}` : 'aluguel garantido ✓'}</small></div></div>
        <div class="nd-dias" aria-label="Lucro de cada dia da semana">${dias}</div>
        <p class="nd2-semt">Semana: <b class="num ${lucroSem < 0 ? 'neg' : 'pos'}">${sinal(lucroSem)}</b> contos</p>
      </article>`;
    return `<div class="nd2 ${primeiraVez ? 'entra' : ''}">
      ${amanhaBloco()}
      <section class="nd2-b nd2-man ${humor}" style="--d:0">
        <div class="nd2-lucro"><small>Lucro de hoje</small><b class="num ${lucro < 0 ? 'neg' : 'pos'}">${primeiraVez && !reduz && !OPC.calmo ? '0' : sinal(lucro)}</b><span>contos</span><em class="${lucro >= (lucroAnt == null ? lucro : lucroAnt) ? 'sobe' : 'desce'}">${cmp}</em></div>
        <div class="nd2-pais"><img src="${rostoDev(PAIS[humor === 'triste' ? 'painho' : 'mainha'])}" alt=""><div class="nd2-fala"><q>${reacao}</q><p>${esc(dica)}</p></div><small>${humor === 'triste' ? 'Painho' : 'Mainha'}</small></div>
      </section>
      <article class="nd2-b nd2-gav" style="--d:1" data-resumo="+${Math.round(entrou)} −${Math.round(saiu)}" data-big="${sinal(lucro)}" data-sub="sobrou na gaveta">
        <h3>A gaveta</h3>
        <div class="gv">
          <div class="gv-col ent"><p class="gv-k">Entrou</p><b class="gv-tot num">+${Math.round(entrou)}</b><ul>${ent.map(x => tile(x, '+')).join('') || '<li class="vz">nada</li>'}</ul></div>
          <span class="gv-op" aria-hidden="true">−</span>
          <div class="gv-col sai"><p class="gv-k">Saiu</p><b class="gv-tot num">−${Math.round(saiu)}</b><ul>${sai.map(x => tile(x, '−')).join('') || '<li class="vz">nada</li>'}</ul>${F.perdaValor ? `<p class="gav-nota">${ICG.estragou} ${F.perdaValor} contos de mercadoria estragaram</p>` : ''}</div>
          <span class="gv-op" aria-hidden="true">=</span>
          <div class="gv-res ${lucro < 0 ? 'neg' : ''}"><p class="gv-k">Sobrou</p><b class="num">${sinal(lucro)}</b><small>contos na gaveta</small></div>
        </div>
      </article>
      ${F.ponto2 || (F.equipe && F.equipe.length) ? `<article class="nd2-b nd2-time" style="--d:1.5" data-tit="${F.ponto2 ? 'O outro ponto' : 'A equipe'}" data-resumo="${F.ponto2 ? sinal(F.ponto2.lucro) : (F.equipe || []).length + ' na equipe'}">
        ${F.ponto2 ? `<div class="tm-p2"><canvas class="tm-vit" data-vit="ponto:${F.ponto2.neg}" aria-hidden="true"></canvas><div><h3>O outro ponto</h3><p><b>${F.ponto2.quem}</b> tocou ${F.ponto2.neg === 'barraca' ? 'a barraca' : 'a bodega'} hoje (${{ sol: '☀️ sol', nublado: '⛅ nublado', chuva: '🌧️ chuva' }[F.ponto2.clima]}).</p><b class="num tm-l ${F.ponto2.lucro < 0 ? 'neg' : ''}">${sinal(F.ponto2.lucro)}</b><small>contos de lucro, já no banco</small></div></div>` : ''}
        ${F.equipe && F.equipe.length ? `<div class="tm-eq"><h3>A equipe</h3><ul>${F.equipe.map(f => `<li><b>${esc(f.nome)}</b><span>${f.feitos} ${f.feitos === 1 ? 'tarefa' : 'tarefas'} no dia</span><small>−${f.sal} de salário</small></li>`).join('')}</ul></div>` : ''}
      </article>` : ''}
      <article class="nd2-b nd2-fre" style="--d:2" data-resumo="${nAt} ${nAt === 1 ? 'comprou' : 'compraram'}${nEm ? ` · ${nEm} embora` : ''}" data-big="${nAt} de ${nAt + nEm}" data-sub="${nAt === 1 ? 'comprou' : 'compraram'}">
        <h3>A freguesia</h3>
        <p class="fre-n"><b class="num">${nAt}</b> compraram${nEm ? ` · <b class="num cz">${nEm}</b> foram embora` : ''}</p>
        <div class="pf-row">${bon(nAt, '')}</div>
        ${grupos ? `<div class="pf-grupos">${grupos}</div>` : '<p class="nd-vazio">Ninguém foi embora. Freguesia satisfeita.</p>'}
        ${porB > 1 ? '<small class="pf-leg">cada boneco = 2 fregueses</small>' : ''}
      </article>
      ${semanaH}
      <article class="nd2-b nd2-pra" style="--d:3" data-big="${falt.length ? falt.length : '✓'}" data-sub="${falt.length ? (falt.length === 1 ? 'coisa faltou' : 'coisas faltaram') : 'nada faltou'}" data-resumo="${falt.length ? `faltou ${falt.length === 1 ? esc(PROD[falt[0][0]].nome.toLowerCase()) : falt.length + ' coisas'}` : 'nada faltou'}">
        <h3>A prateleira</h3>
        <div class="pra"><div><small>O que mais deu lucro</small>${podH}</div>
        <div><small>O que faltou</small>${faltH}</div></div>
      </article>
      <details class="nd2-contas"><summary>Ver as contas</summary>
        <div class="nd-conta">${barra('entrou', 'Entrou', entrou, h.recebido || (F.sol && F.sol.renda) ? [`${h.receita - (F.sol ? F.sol.renda : 0)} em vendas`, h.recebido ? `${h.recebido} de fiado` : '', F.sol && F.sol.renda ? `${F.sol.renda} de guarda-sol` : ''].filter(Boolean).join(' + ') : 'vendas no caixa')}${barra('saiu', 'Saiu', saiu, h.gelo ? `${saiu - h.gelo} no atacado + ${h.gelo} de gelo` : 'compra no atacado')}</div>
        <ul class="nd-linha">${mini}</ul>
        <section class="nd-tres"><article class="nd-c bom"><h3>Deu mais lucro</h3>${campH}</article><article class="nd-c embora"><h3>Foram embora</h3>${emboraH}</article></section>
      </details>
    </div>`;
  }
  // ===== fofocas de amanhã: o que o bairro sabe do próximo expediente =====
  let fofoAberta = false;
  function fofocas() {
    if (!S) return [];
    const a = S.amanha || {}, l = [], bar = ehBarraca(), PR = proxPasso();
    const F2 = (ic, tag, tit, txt, quem, img) => l.push({ ic, tag, tit, txt, quem, img });
    if (a.prev) {
      const t = { sol: ['☀️', 'Sol de rachar', bar ? 'Dia de praia cheia. Encha o isopor de coco e de água.' : 'Calor puxa refri, água e picolé. Deixe a geladeira cheia.'],
        nublado: ['⛅', 'Céu fechadinho', bar ? 'Praia mais calma. Compre menos coco e mais tapioca e cocada.' : 'Dia normal de bodega. O de sempre sai bem.'],
        chuva: ['🌧️', 'Vem chuva aí', bar ? 'O povo corre pra palha da barraca. Caldinho e café saem bem.' : 'Chuva puxa café, cuscuz e pão. Gelado encalha.'] }[a.prev];
      F2(t[0], a.prev === 'sol' ? 'bom' : a.prev === 'chuva' && !bar ? 'dica' : 'olho', t[1], t[2], 'Seu Biu, olhando o céu do bar');
    }
    if (a.festa) F2('🎉', 'bom', 'Festa na rua', 'Vem 25% mais gente. Capriche no estoque.', 'Zefa, que sabe de tudo');
    if (a.radio) F2('📻', 'bom', 'Seu anúncio toca na rádio', 'A Maré Mansa FM fala da loja de manhã: mais gente.', 'Locutor da rádio');
    if (a.atacarejo) F2('🚚', 'dica', 'Compra no atacarejo', 'Estoque 20% mais barato, mas a loja só abre às 7h.', 'Seu Damião');
    if (a.conc && PROD[a.conc]) F2('🏷️', 'olho', `Os Parceiros vão baratear ${PROD[a.conc].nome.toLowerCase()}`, 'Esse produto vende menos aqui amanhã. Compre pouco dele de madrugada.', 'Um primo que trabalha lá', imgP(a.conc, 'mini'));
    if (a.chuva) F2('☔', 'olho', 'Disseram que chove', 'Pode ser boato, pode não ser. Melhor ter café no balcão.', 'Dona Socorro');
    if (a.cafeCaro) F2('☕', 'olho', 'Café vai subir no atacado', 'Quem estocar hoje paga menos amanhã.', 'Seu Damião');
    // o que vai faltar
    const pouco = naLoja().map(k => [k, (S.prat[k] || 0) + (S.estoque[k] || 0), ((S.hist.at(-1) || {}).vendas || {})[k] || 0]).filter(([, q, v]) => v >= 3 && q < v).sort((x, y) => (x[1] - x[2]) - (y[1] - y[2]))[0];
    if (pouco) F2('📦', 'olho', `Vai faltar ${PROD[pouco[0]].nome.toLowerCase()}`, `Hoje saíram ${pouco[2]} e só tem ${pouco[1]} guardado. Compre mais na madrugada.`, 'Mainha, de olho na prateleira', imgP(pouco[0], 'mini'));
    // caderninho
    const dev = S.caderno.filter(d => !d.pago).sort((x, y) => y.valor - x.valor)[0];
    if (dev && dev.valor >= 5) F2('📒', 'dica', `${dev.nome} deve ${dev.valor} contos`, 'Dá pra cobrar hoje no Caderninho. Ou perdoar e ganhar fama.', 'O caderninho, aberto no balcão');
    // aluguel
    if (PR.passo === 1 && diaSemana() === 6) F2('🏠', 'olho', `Amanhã vence a conta de ${CONTA}`, S.caixa >= CONTA ? 'Tem dinheiro no banco. Pode dormir tranquilo.' : `Faltam ${Math.round(CONTA - S.caixa)} contos. Venda bem amanhã cedo.`, 'O dono do ponto');
    // equipe
    if (temEra('mercadinho') && (S.equipe || []).length < maxEquipe()) F2('⚽', 'bom', 'Tem gente na peneira', 'Três candidatos querem trabalhar com você. Veja na aba Equipe.', 'Kelly, que mora na outra rua');
    return l;
  }
  function amanhaBloco() {
    const PR = proxPasso(), d = S.data + PR.passo, a = S.amanha || {}, l = fofocas();
    const CL = { sol: ['☀️', 'Sol forte'], nublado: ['⛅', 'Nublado'], chuva: ['🌧️', 'Chuva'] }[a.prev || 'sol'];
    const TAG = { bom: 'Boa notícia', olho: 'Fique de olho', dica: 'Dica' };
    const falta = Math.max(0, CONTA - S.caixa);
    const prox = `<section class="am-prox">
        <div class="am-dia"><small>${PR.passo > 1 ? `Próximo dia jogado · daqui a ${PR.passo} dias` : 'Amanhã'}</small><b>${DIAS[d % 7]}</b><span>${fmtData(d)}</span></div>
        <div class="am-clima"><span class="am-ic" aria-hidden="true">${CL[0]}</span><div><small>Previsão</small><b>${CL[1]}</b><span>acerta 8 em cada 10 vezes</span></div></div>
        <div class="am-conta"><small>${PR.passo > 1 ? 'Aluguel até lá' : `Conta de ${CONTA}`}</small><b class="num ${falta && PR.passo === 1 ? '' : 'ok'}">${PR.passo > 1 ? (PR.aluguel ? milhar(PR.aluguel) : '0') : falta ? `faltam ${milhar(falta)}` : 'garantida ✓'}</b><i class="nd-bar"><i style="width:${Math.max(0, Math.min(100, S.caixa / Math.max(1, PR.passo > 1 ? PR.aluguel || 1 : CONTA) * 100))}%"></i></i><span>${PR.passo > 1 ? 'sai do banco no caminho' : diaSemana() === 6 ? 'vence amanhã' : `vence no domingo`}</span></div>
      </section>`;
    const zefa = { pele: '#d9a37e', roupa: 'vestido', c1: '#e86a92', c2: '#f2c230', padrao: 'pontos', cabelo: '#3a2a20', estilo: 'cacheado', chinelo: '#e86a92', corpo: 'cheinho', rosto: 'nada', aces: 'brinco', sig: 'zefa' };
    const card = (f, i) => `<li class="fo-c t-${f.tag} ${l.length % 2 && i === l.length - 1 ? 'larga' : ''}" style="--i:${i}">
        <span class="fo-ic" aria-hidden="true">${f.img || f.ic}</span>
        <div><small class="fo-tag">${TAG[f.tag]}</small><b>${esc(f.tit)}</b><p>${esc(f.txt)}</p><em>quem contou: ${esc(f.quem)}</em></div></li>`;
    // próximos passos: sempre dois cards lado a lado
    const { e, prox: pe, v, frac } = eraInfo();
    const maqs = melhoriasTodas().filter(m => !m.tem).sort((x, y) => x.custo - y.custo), alvo = maqs.find(m => m.custo > S.caixa) || maqs[0];
    const passo1 = pe ? `<article class="am-passo"><small>Próxima era</small><h4>${pe.nome}</h4><i class="nd-bar"><i style="width:${Math.round(frac * 100)}%"></i></i><p>faltam <b class="num">${milhar(pe.de - v)}</b> contos de vendas · libera ${esc(pe.libera)}</p></article>`
      : `<article class="am-passo"><small>Era</small><h4>${e.nome}</h4><p>A maior de todas. Agora é crescer.</p></article>`;
    const passo2 = alvo ? `<article class="am-passo"><small>${alvo.custo <= S.caixa ? 'Já dá pra comprar' : 'Juntando pra'}</small><h4><img src="${icoMel(alvo.id)}" alt="">${esc(nomeMel(alvo.id))}</h4><i class="nd-bar"><i style="width:${Math.min(100, S.caixa / alvo.custo * 100)}%"></i></i><p>${alvo.custo <= S.caixa ? `custa <b class="num">${milhar(alvo.custo)}</b> · em Melhorar a loja` : `faltam <b class="num">${milhar(alvo.custo - S.caixa)}</b> de ${milhar(alvo.custo)} contos`}</p></article>`
      : `<article class="am-passo"><small>Loja</small><h4>Tudo comprado</h4><p>Hora de pensar no segundo ponto.</p></article>`;
    const fofo = `<details class="fofo amb" ${fofoAberta ? 'open' : ''}>
        <summary aria-describedby="fofoDica"><img src="${rostoDev(zefa)}" alt=""><span class="fo-t"><b>O que te espera amanhã</b><small>${PR.passo > 1 ? fmtData(d) : DIAS[d % 7]} · ${CL[0]} ${CL[1].toLowerCase()} · ${l.length ? `${l.length} ${l.length === 1 ? 'fofoca fresquinha' : 'fofocas fresquinhas'}` : 'o bairro tá calmo'}</small></span>
          <span class="fo-prev" aria-hidden="true">${l.slice(0, 5).map(f => `<i>${f.img || f.ic}</i>`).join('')}</span><span class="fo-n num">${l.length}</span><span class="fo-seta" aria-hidden="true">›</span>
          <span class="fo-dica" id="fofoDica" role="tooltip">Fofoca é informação <b>arretada</b> sobre o expediente de amanhã: o tempo, quem vem, o que vai faltar e o que a concorrência anda aprontando.</span></summary>
        <div class="amb-corpo">${prox}<h4 class="amb-t">Fofocas do bairro</h4>
        <ul class="fo-g">${l.map(card).join('') || '<li class="fo-c larga"><span class="fo-ic">🤫</span><div><b>Ninguém soltou nada</b><p>Dia comum. Faça o de sempre.</p></div></li>'}</ul>
        <h4 class="amb-t">O próximo passo</h4><div class="am-passos">${passo1}${passo2}</div></div>
      </details>`;
    return fofo;
  }
  // quando o próximo dia jogado não é amanhã: o que vai passar até lá
  function calendarioH() {
    const PR = proxPasso(), n = PR.passo - 1, so = lucroSozinha() * n, fica = S.caixa + so - PR.aluguel;
    return `<section class="nd-cal nd2-b" style="--d:4" data-tit="Até o próximo dia" data-resumo="${fmtData(S.data + PR.passo, true)}">
        <div class="nd-cal-d"><small>Próximo dia jogado</small><b>${fmtData(S.data + PR.passo)}</b><span>${DIAS[(S.data + PR.passo) % 7]} · daqui a ${PR.passo} dias</span></div>
        <div class="nd-cal-t"><b>${n} ${n === 1 ? 'dia passa' : 'dias passam'} com ${eraDe(S.acum || 0).id === 'bodega' ? 'Mainha' : 'a equipe'} tomando conta</b>
          <ul><li><span>A loja vende sozinha, uns</span><b class="num pos">+${so}</b></li><li><span>Aluguel e luz ${PR.semanas ? `(${PR.semanas} ${PR.semanas === 1 ? 'semana' : 'semanas'})` : ''}</span><b class="num ${PR.aluguel ? 'neg' : ''}">${PR.aluguel ? '−' + PR.aluguel : '0'}</b></li><li class="tot"><span>Deve ficar no banco</span><b class="num ${fica < 0 ? 'neg' : ''}">${Math.round(fica)}</b></li></ul>
          ${fica < 0 ? '<p class="nd-dica">Cuidado: do jeito que está, não fecha a conta. Venda mais amanhã ou gaste menos hoje.</p>' : ''}</div>
      </section>`;
  }
  let subMel = 'maq';
  const icoE = id => iconURL('e:' + id + ':' + (ehBarraca() ? 'b' : 'o'), CENA.iconeMel(id, ehBarraca() ? 'barraca' : 'bodega'), 2);
  const icoMel = id => MAQ[id] || id === 'casa' ? icoM(id) : icoE(id);
  const nomeMel = id => id === 'casa' ? 'A casa do lado' : MAQ[id] ? MAQ[id].nome : (MEL().find(x => x.id === id) || { nome: id }).nome;
  // versinho de cordel de cada melhoria (duas linhas)
  const VMEL = {
    freezer: ['Dindin, picolé, sorvete,', 'a tarde inteira gelada.'], geladeira2: ['Duas portas, mais um lugar:', 'refri gelado não falta.'], gondola: ['Gôndola no meio do salão,', 'mais mercadoria na mão.'],
    cafeteira: ['Café passado no coador,', 'cheiro bom pra quem chegou.'], cuscuzeira: ['Cuscuz com ovo de manhã,', 'freguês volta amanhã.'], sanduicheira: ['Misto quente na chapinha,', 'lucro bom na manhãzinha.'], estufa: ['Coxinha e pastel quentinho,', 'vitrine que chama o vizinho.'],
    guardasol: ['Sombra fresca pra alugar,', 'o turista fica a olhar o mar.'], tapioqueira: ['Tapioca de coco na hora,', 'ninguém da orla vai embora.'], panela: ['Panelão de milho cozido,', 'cheiro que deixa o povo vencido.'], fogareiro: ['Caldinho de feijão no fogo,', 'chuva vira festa logo.'], churrasqueira: ['Queijo coalho no espeto,', 'dourado, quente e completo.'],
    ventilador: ['Vento fresco na parede,', 'ninguém mais passa sede.'], maquininha: ['Passa o cartão, bate o bip,', 'sem troco e sem chilique.'], registradora: ['Visor consertado e brilhando,', 'o troco certo vai mostrando.'], radio: ['Forró baixinho no balcão,', 'a fila dança e não diz não.'],
    pintura: ['Tinta nova na parede,', 'a rua toda vê e se mete.'], plantas: ['Planta, quadro e devoção,', 'aconchego no coração.'], formica: ['Balcão novo, bem ajeitado,', 'freguês espera sossegado.'], cadeiras: ['Cadeira posta na calçada,', 'a fila fica sossegada.'], letreiro: ['Letreiro pintado à mão,', 'chama freguês de montão.'],
    casa: ['A casa do lado é nossa,', 'cabe mais coisa na roça!'],
    andar: ['Subiu mais um andar,', 'a rua toda veio olhar.'], deck: ['Deck novo na areia quente,', 'sombrinha pra toda gente.']
  };
  // regra do design system: o valor fica GRANDE e fora do botão; o botão tem uma linha só
  const milhar = n => Math.round(n).toLocaleString('pt-BR');
  const valorG = (v, apagado, rot) => `<div class="vl-g ${apagado ? 'apagado' : ''}"><b class="num">${milhar(v)}</b><span>${rot || 'contos'}</span></div>`;
  const juntaH = custo => `<div class="vl-junta"><i class="nd-bar"><i style="width:${Math.min(100, Math.max(0, S.caixa) / custo * 100)}%"></i></i><small>faltam <b class="num">${milhar(custo - S.caixa)}</b> contos</small></div>`;
  function cardMel(o) {
    // o: { id, nome, txt, custo, tem, img, libera, espaco }
    const pode = S.caixa >= o.custo, hoje = S.compradas.includes(o.id);
    const ok = pode && !o.trava;
    const preco = o.tem ? `<span class="nm-tem">${hoje ? 'Comprado hoje: amanhã já está na loja' : 'Já tem'}</span>`
      : valorG(o.custo, !ok) + (o.trava ? `<p class="vl-trava">🔒 ${o.trava}</p>`
        : ok ? `<button type="button" class="prim bt-g nm-compra" ${o.attr}>Comprar</button>` : juntaH(o.custo));
    const v = VMEL[o.id];
    return `<article class="nm cordel ${o.tem ? 'tem' : ok ? 'pode' : 'longe'}" data-card="${o.id}">
      <p class="nm-cab"><span>Folheto de melhoria</span><span>${o.tem ? 'na loja' : o.trava ? 'trancado' : pode ? 'dá pra comprar' : 'juntando'}</span></p>
      <div class="nm-foto">${o.img}${o.tem ? '<span class="nm-carimbo">NA LOJA</span>' : ''}</div>
      ${window.VIT && VIT.tem(o.id) ? `<canvas class="nm-vit" data-vit="${o.id}" aria-hidden="true"></canvas>` : ''}
      <div class="nm-t"><h4>${esc(o.nome)}</h4>${v ? `<p class="nm-v">${v[0]}<br>${v[1]}</p>` : ''}<i class="nm-orna" aria-hidden="true"></i><p class="nm-ef">${o.txt}</p>${o.libera || ''}</div>
      <div class="nm-p">${preco}</div></article>`;
  }
  function abaMelhorar() {
    const segs = [['maq', 'Máquinas', 'liberam produtos novos'], ['equip', 'Equipamentos', 'ajudam no dia a dia'], ['reforma', 'Reforma', 'deixam a loja bonita e famosa'], ['crescer', 'Crescer', 'mais espaço pra loja']];
    const ord = l => l.sort((a, b) => (a.tem - b.tem) || ((S.caixa >= b.custo) - (S.caixa >= a.custo)) || a.custo - b.custo);
    let corpo = '';
    if (subMel === 'crescer') corpo = abaCrescer();
    else if (subMel === 'maq') {
      corpo = ord(Object.entries(MAQ).map(([m, q]) => ({
        id: m, nome: q.nome, custo: q.custo, tem: !!S.up[m], attr: `data-maq="${m}"`, txt: esc(q.txt), img: `<img class="ico-g" src="${icoM(m)}" alt="">`,
        libera: q.libera.length ? `<div class="nm-lib"><small>Libera</small>${q.libera.map(id => `<span>${imgP(id, 'mini')}${esc(PROD[id].nome)}</span>`).join('')}</div>`
          : `<div class="nm-lib"><small>Espaço</small><span>${m === 'gondola' ? '+2 vagas de mercearia' : m === 'guardasol' ? 'Renda de aluguel e +15% de paciência' : '+1 vaga de geladeira'}</span></div>`
      }))).map(cardMel).join('');
    } else {
      const l = MEL().filter(m => m.tipo === subMel).map(m => ({ id: m.id, nome: m.nome, custo: m.custo, tem: !!S.up[m.id], attr: `data-mel="${m.id}"`, txt: esc(m.efeito), img: `<img class="ico-g" src="${icoE(m.id)}" alt="">` }));
      if (false) l.push({ id: 'casa', nome: S.up.casa ? 'A casa do lado é sua' : 'Comprar a casa do lado', custo: CASA, tem: !!S.up.casa, attr: 'data-casa="1"', txt: 'A parede do fundo vira passagem: +2 vagas de mercearia, +1 de frio, +1 de gelado e depósito para 40 de cada.', img: `<img class="ico-g" src="${icoM('casa')}" alt="">` });
      corpo = ord(l).map(cardMel).join('');
    }
    const conta = k => { if (k === 'crescer') return (!S.up.andar && temEra('mercadinho') && S.caixa >= ANDAR ? 1 : 0) + ((ehBarraca() ? !S.up.deck && S.caixa >= DECK : !S.up.casa && S.caixa >= CASA) ? 1 : 0); const l = melhoriasTodas().filter(m => (k === 'maq' ? m.k === 'maq' : m.k === k)); return l.filter(m => !m.tem && m.custo <= S.caixa).length; };
    // o que dá pra comprar vem primeiro; o segundo ponto só sobe para o topo quando já pode ser comprado (ou já é seu)
    const heroAcima = !!S.ponto2 || (temEra('emporio') && S.caixa >= PONTO2);
    if (CEL.on()) {
      // celular: chips de categoria numa faixa; um card por vez, na largura toda; o segundo ponto bloqueado vai para o fim
      const cards = corpo.match(/<article class="nm [\s\S]*?<\/article>/g) || [corpo];
      if (subMel === 'reforma') cards.push(cardNome());
      if (subMel !== 'crescer') { const hp = heroPonto(); if (heroAcima) cards.unshift(hp); else cards.push(hp); }
      const CURTO = { equip: 'Equip.' };
      const eqOn = abaNoite === 'equipe';
      return `<div class="nm-seg cel-chips" role="tablist">${segs.map(([k, t0]) => { const t = CURTO[k] || t0; const n = conta(k); return `<button type="button" role="tab" data-sub="${k}"${eqOn ? ' data-aba="melhorar"' : ''} aria-selected="${!eqOn && subMel === k}">${t}${n ? `<i class="num">${n}</i>` : ''}</button>`; }).join('')}<button type="button" role="tab" data-aba="equipe" aria-selected="${eqOn}">Equipe</button></div>
        <div class="nm-car">${CEL.html(cards, 'Melhorias')}</div>`;
    }
    return `${heroAcima ? heroPonto() : ''}<div class="nm-seg" role="tablist">${segs.map(([k, t, d]) => { const n = conta(k); return `<button type="button" role="tab" data-sub="${k}" aria-selected="${subMel === k}"><img class="nm-seg-i" src="${k === 'crescer' ? icoM(ehBarraca() ? 'guardasol' : 'casa') : k === 'maq' ? icoM(ehBarraca() ? 'tapioqueira' : 'freezer') : icoE(k === 'equip' ? 'radio' : 'pintura')}" alt=""><b>${t}${n ? `<i class="num">${n}</i>` : ''}</b><small>${d}</small></button>`; }).join('')}</div>
      ${subMel === 'crescer' ? corpo : `<div class="nm-grade">${corpo}</div>`}
      ${subMel === 'reforma' ? cardNome() : ''}
      ${heroAcima ? '' : heroPonto()}`;
  }
  function cardNome() {
    return `<article class="nome-loja"><div class="nl-t"><small class="selo-a">Fachada</small><h3>Nome da loja</h3>
      <p>${S.up.letreiro ? 'Pintado à mão na placa da fachada.' : 'Escrito na placa da fachada. Com o <b>letreiro pintado à mão</b> fica colorido.'}</p></div>
      <div class="nl-campo"><input id="nlIn" maxlength="28" value="${esc(nomeLoja())}" aria-label="Nome da loja" autocomplete="off"><button type="button" data-nl="dado">Sortear</button><button type="button" class="prim" data-nl="ok">Pintar</button></div></article>`;
  }

  // ===================== CRESCER: ampliar, andar de cima, equipe e segundo ponto (v69, protótipo) =====================
  const ANDAR = 900, DECK = 300, PONTO2 = 2500;   // segundo ponto: ~2 h de jogo (Empório + juntar)
  const eraIdx = id => ERAS.findIndex(e => e.id === id);
  const temEra = id => eraIdx(eraDe(S.acum || 0).id) >= eraIdx(id);
  const faltaEra = id => Math.max(0, ERAS[eraIdx(id)].de - (S.acum || 0));
  const outroNeg = () => ehBarraca() ? 'bodega' : 'barraca';
  // funcionário: tino (o que faz bem) e personalidade (o jeito), escolhidos na contratação
  const FTINOS = {
    ligeiro: { nome: 'Ligeiro no caixa', ic: '⚡', txt: 'Cobra 40% mais rápido.' },
    conta: { nome: 'Conta de cabeça', ic: '🧮', txt: 'Nunca erra o troco.' },
    papo: { nome: 'Bom de papo', ic: '💬', txt: 'A fila tem 30% mais paciência.' },
    braco: { nome: 'Braço forte', ic: '💪', txt: 'Repõe a prateleira bem mais ligeiro.' }
  };
  const FPERS = {
    piadista: { nome: 'Piadista', g: ['o Piadista', 'a Piadista'], gesto: 'ri', txt: 'Conta piada pra fila: de vez em quando ela fica calminha.', falas: ['Sabe por que o coco não briga? Porque ele é de boa água!', 'Essa fila tá maior que fila de banco em dia 5!', 'Calma, gente, que o troco vem!'] },
    fofoca: { nome: 'Fofoqueiro', g: ['o Fofoqueiro', 'a Fofoqueira'], gesto: 'cochicha', txt: 'Traz as notícias do bairro: às vezes a fama sobe.', falas: ['Vocês souberam da filha de Dona Lurdes?', 'Psiu, depois te conto uma…', 'O povo tá dizendo que aqui é o melhor da rua!'] },
    mole: { nome: 'Coração mole', g: ['o Coração Mole', 'a Coração Mole'], gesto: 'coracao', txt: 'Deixa pendurar no caderno sem perguntar.', falas: ['Pode levar, depois acerta.', 'Ô, coitado, tá apertado…', 'Fica tranquilo, viu?'] },
    avexado: { nome: 'Avexado', g: ['o Avexado', 'a Avexada'], gesto: 'corre', txt: 'Faz tudo correndo. Erra troco de vez em quando.', falas: ['Próximo! Próximo!', 'Vambora, vambora!', 'Ligeiro que hoje tá cheio!'] },
    calado: { nome: 'Calado', g: ['o Calado', 'a Calada'], gesto: 'cruza', txt: 'Não fala quase nada. Cobra um pouco menos.', falas: ['…', 'Hm.', 'Bom dia.'] }
  };
  const NOMES_F = ['Kelly', 'Jailson', 'Rayane', 'Wellington', 'Damiana', 'Cicinho', 'Joelma', 'Edvaldo', 'Valdirene', 'Thiago', 'Lucinha', 'Genivaldo', 'Josefa', 'Ítalo', 'Maysa', 'Raimundinho'];
  const ELA = new Set(['Kelly', 'Rayane', 'Damiana', 'Joelma', 'Valdirene', 'Lucinha', 'Josefa', 'Maysa']);
  const apelido = f => FPERS[f.pers].g[ELA.has(f.nome) ? 1 : 0];
  // cada boneco ganha um registro para a vitrine desenhar solto, com o gesto do jeito dele
  const regGente = (f, k) => { if (window.VIT && VIT.gente) VIT.gente[k] = { spec: f.spec, gesto: FPERS[f.pers].gesto }; return 'gente:' + k; };
  const maxEquipe = () => S.up.andar ? 2 : 1;
  function candidatos() {
    if (S.cand && S.cand.dia === S.dia) return S.cand.l;
    const usados = new Set((S.equipe || []).map(f => f.nome)), l = [];
    const tinos = Object.keys(FTINOS).sort(() => Math.random() - 0.5);
    for (let i = 0; i < 3; i++) {
      let nome; do nome = pick(NOMES_F); while (usados.has(nome)); usados.add(nome);
      const tino = tinos[i], pers = pick(Object.keys(FPERS));
      l.push({ nome, spec: specAleatorio(), tino, pers, sal: Math.round(16 + (tino === 'ligeiro' || tino === 'conta' ? 4 : 0) + (pers === 'calado' ? -3 : 0) + rnd(0, 3)), papel: tino === 'braco' ? 'repor' : 'caixa' });
    }
    S.cand = { dia: S.dia, l }; return l;
  }
  // no expediente: cada funcionário vira uma pessoinha na loja
  let equipe = [];
  const descanso = F => F.papel === 'caixa' ? [L.caixa[0] - 4.5, L.caixa[1]] : [L.deposito[0] + 3, L.deposito[1] + 3];
  function montaEquipe() {
    equipe.forEach(limpa);
    equipe = (S.equipe || []).map((f, i) => { const e = { func: true, i, ...f, x: 0, y: 0, dir: L.olhaJ, path: null, andando: false, atende: null, t: 0, tarefa: null, leva: null, espera: 0, prox: rnd(20, 60) }; [e.x, e.y] = descanso(e); if (i && e.papel === 'caixa') e.x -= 3; return e; });
  }
  const funcCaixa = () => equipe.find(F => F.papel === 'caixa');
  function funcAtende(F, c) {
    c.estado = 'pagandoF'; c.dir = L.olhaC; c.total = c.cesta.reduce((a, id) => a + precoEf(id), 0);
    F.atende = c; F.t = 2.6 * (F.tino === 'ligeiro' ? 0.6 : 1) * (F.pers === 'avexado' ? 0.75 : 1); F.dir = L.olhaJ;
    if (Math.random() < 0.25) diz(F, pick(['Pode passar!', 'Achou tudo?', saudacao()]), 2);
  }
  function funcConclui(F) {
    const c = F.atende; F.atende = null; if (!c || c.estado !== 'pagandoF') return;
    prepPaga(c);
    if (c.querFiado) { if (F.pers === 'mole') { c.fiado = true; diz(F, 'Pode levar, depois acerta.', 2.4); } else diz(c, 'Tá certo, pago agora.', 2.2); }
    const erra = c.nota > c.total && !c.cartao && !c.fiado && F.tino !== 'conta' && Math.random() < (F.pers === 'avexado' ? 0.2 : 0.07);
    if (erra) { const v = rnd(1, 3); S.caixa -= v; S.st.trocoErrado = (S.st.trocoErrado || 0) + 1; setTimeout(() => flutua(F, `${F.nome} errou o troco: −${v}`, 'mau'), 400); }
    F.dia = (F.dia || 0) + 1; const f = (S.equipe || [])[F.i]; if (f) f.feitos = (f.feitos || 0) + 1;
    conclui(c, pick(['Obrigado!', 'Valeu!', 'Até amanhã!']));
  }
  function tickEquipe(dt) {
    for (const F of equipe) {
      if (F.espera > 0) { F.espera -= dt; F.andando = false; continue; }
      // jeito de cada um: fala sozinho de vez em quando
      F.prox -= dt;
      if (F.prox <= 0) {
        F.prox = rnd(35, 80); const P = FPERS[F.pers]; diz(F, pick(P.falas), 3);
        if (F.pers === 'piadista' && fila.length > 1) { S.calmaAte = S.min + 30; flutua(F, 'a fila riu e acalmou', 'bom'); }
        if (F.pers === 'fofoca' && Math.random() < 0.4) { mudaFama(1); flutua(F, '+1 de fama', 'bom'); }
      }
      if (F.papel === 'caixa') {
        const alvo = J.local === 'caixa' || (J.path && J.tarefa && J.tarefa.etapa === 'volta') ? descanso(F) : L.caixa;
        if (F.atende) { F.t -= dt; if (F.t <= 0) funcConclui(F); continue; }
        if (F.posto && J.local !== 'caixa' && caixaDe && caixaDe.estado === 'pagando') { const c = caixaDe; fechaCaixa(); funcAtende(F, c); continue; }
        if (Math.hypot(F.x - alvo[0], F.y - alvo[1]) > 0.3 && (!F.path || !F.path.length)) F.path = [[alvo[0], alvo[1]]];
        F.posto = anda(F, dt, 9) && alvo === L.caixa;
        if (!F.path || !F.path.length) F.dir = L.olhaJ;
        continue;
      }
      // repositor: pega no depósito e enche a prateleira que está acabando
      const v = 11 * (F.tino === 'braco' ? 1.6 : 1) * (F.pers === 'avexado' ? 1.2 : 1);
      if (!F.tarefa) {
        const id = naLoja().find(k => S.prat[k] <= 2 && S.estoque[k] > 0 && !(J.tarefa && J.tarefa.id === k));
        if (id) { F.tarefa = { id, etapa: 'deposito' }; F.path = rota([F.x, F.y], S.up.casa ? L.depositoA : L.deposito); }
        else { const d = descanso(F); if (Math.hypot(F.x - d[0], F.y - d[1]) > 0.5 && (!F.path || !F.path.length)) F.path = rota([F.x, F.y], d); anda(F, dt, v); }
        continue;
      }
      if (!anda(F, dt, v)) continue;
      const t = F.tarefa;
      if (t.etapa === 'deposito') {
        const q = Math.min(S.estoque[t.id], PRAT - S.prat[t.id]);
        if (q <= 0) { F.tarefa = null; continue; }
        S.estoque[t.id] -= q; t.qtd = q; F.leva = t.id; F.espera = F.tino === 'braco' ? 0.3 : 0.7; t.etapa = 'prateleira';
        const [px, py] = posProd(t.id); F.path = rota([F.x, F.y], [px + (px < 12 ? 2 : 0), py + (px < 12 ? 0 : 1)]);
      } else {
        S.prat[t.id] = Math.min(PRAT, S.prat[t.id] + t.qtd); F.leva = null; F.espera = 0.6; F.dir = '-x'; SOM.fx('repor');
        flutua(F, `${F.nome} repôs ${PROD[t.id].nome.toLowerCase()}`, 'bom'); F.dia = (F.dia || 0) + 1; F.tarefa = null;
        const f = (S.equipe || [])[F.i]; if (f) f.feitos = (f.feitos || 0) + 1;
      }
    }
  }
  // o segundo ponto: no protótipo, Painho (barraca) ou Mainha (bodega) toma conta e a noite traz o resultado
  function rodaPonto2() {
    const p = S.ponto2; if (!p) return null;
    const cl = S.hoje.clima, base = NEG_INFO[p.neg].clima[cl] || 60, venda = Math.round(base * (0.85 + Math.random() * 0.3) * 0.8), custo = p.neg === 'barraca' ? 25 + (GELO[cl] || 10) : 25;
    const lucro = venda - custo; S.caixa += lucro; S.acum = (S.acum || 0) + Math.max(0, venda);
    p.hist = (p.hist || []).concat(lucro).slice(-7);
    return { neg: p.neg, quem: p.neg === 'barraca' ? 'Painho' : 'Mainha', lucro, clima: cl, venda };
  }
  // ----- a vitrine do segundo ponto: no topo de "Melhorar a loja", sempre à vista -----
  function heroPonto(mini) {
    const o = outroNeg(), t = NEG_INFO[o], tem2 = !!S.ponto2, era = temEra('emporio'), pode = era && S.caixa >= PONTO2;
    const nome = o === 'barraca' ? 'Barraca na orla de Cabo Branco' : 'Bodega de esquina em Tambaú';
    const quem = o === 'barraca' ? 'Painho' : 'Mainha';
    const sub = tem2 ? `${quem} toma conta enquanto você cuida daqui. ${S.ponto2.hist && S.ponto2.hist.length ? `No último dia: <b class="num">${sinal(S.ponto2.hist.at(-1))}</b> contos.` : 'Abre amanhã cedo.'}`
      : o === 'barraca' ? 'O dono quer passar o ponto: deck na areia, isopor e vista pro mar. Dia de sol enche o bolso.' : 'O dono quer passar o ponto: freguesia fiel, caderninho e pão das seis. Rende todo dia, chova ou faça sol.';
    const sol = Object.values(t.clima);
    let acao;
    if (tem2) acao = `<span class="hp-tem">Seu segundo ponto ✓</span>`;
    else if (!era) acao = `<div class="hp-trava"><small>🔒 Libera quando a loja virar <b>Empório</b></small><i class="nd-bar"><i style="width:${Math.min(100, (S.acum || 0) / ERAS[eraIdx('emporio')].de * 100)}%"></i></i><small>faltam <b class="num">${milhar(faltaEra('emporio'))}</b> contos de vendas</small></div>`;
    else if (!pode) acao = juntaH(PONTO2);
    else acao = `<button type="button" class="prim bt-g bt-xl hp-compra" data-ponto="1">Comprar o ponto</button>`;
    if (!tem2) acao = `<small class="hp-rot">Preço do ponto</small>${valorG(PONTO2, !pode)}${acao}`;
    return `<article class="hero-ponto ${tem2 ? 'tem' : pode ? 'pode' : 'longe'} ${mini ? 'mini' : ''}" data-card="ponto">
      <div class="hp-palco"><span class="hp-raios" aria-hidden="true"></span><canvas class="hp-vit" data-vit="ponto:${o}" aria-hidden="true"></canvas></div>
      <div class="hp-t"><small class="hp-kick">${tem2 ? 'Seu segundo ponto' : 'Segundo ponto à venda'}</small><h3>${nome}</h3><p>${sub}</p>
        <ul class="hp-num"><li><b class="num">≈ ${sol[0]}</b><small>☀️ dia de sol</small></li><li><b class="num">≈ ${sol[2]}</b><small>🌧️ dia de chuva</small></li><li><b>${quem}</b><small>toma conta</small></li></ul></div>
      <div class="hp-p">${acao}</div></article>`;
  }
  // ----- aba Crescer -----
  function abaCrescer() {
    const bar = ehBarraca(), merc = temEra('mercadinho');
    const cards = [];
    if (bar) cards.push({ id: 'deck', vit: 'deck', nome: 'Deck estendido na areia', custo: DECK, tem: !!S.up.deck, attr: 'data-deck="1"', txt: 'Mais deck na frente, com mesinha e sombrinha: 8% mais fregueses e isopor para 40 de cada.', img: '' });
    else cards.push({ id: 'casa', vit: 'casa', nome: S.up.casa ? 'A casa do lado é sua' : 'Comprar a casa do lado', custo: CASA, tem: !!S.up.casa, attr: 'data-casa="1"', txt: 'A parede do fundo vira passagem: +2 vagas de mercearia, +1 de frio, +1 de gelado e depósito para 40 de cada.', img: '' });
    cards.push({ id: 'andar', vit: 'andar', nome: bar ? 'Terraço de cima' : 'Andar de cima', custo: ANDAR, tem: !!S.up.andar, attr: 'data-andar="1"', trava: merc ? null : `Libera no Mercadinho · faltam ${Math.round(faltaEra('mercadinho'))} de vendas`,
      txt: bar ? 'Um terraço por cima da barraca, com rede e vista pro mar: 15% mais turistas, +8 de fama, depósito maior e lugar para mais um funcionário.' : 'Sobe mais um andar: depósito em cima (+24 de cada), 10% mais fregueses, +8 de fama e lugar para mais um funcionário.', img: '' });
    return `<div class="nm-grade">${cards.map(cardMel).join('')}</div>
      <p class="cr-nota">A equipe agora tem aba própria: <button type="button" class="bt-ter" data-aba="equipe">Escalação ›</button></p>`;
  }
  // ----- aba Equipe: as pessoas alinhadas, cada uma solta em cima do seu card -----
  function abaEquipe() {
    const merc = temEra('mercadinho'), eq = S.equipe || [], max = maxEquipe(), bar = ehBarraca();
    const cand = merc && eq.length < max ? candidatos() : [];
    const fig = k => `<canvas class="pen-fig" data-vit="gente:${k}" aria-hidden="true"></canvas><span class="pen-chao" aria-hidden="true"></span>`;
    const meu = (f, i) => { regGente(f, 'eq' + i); return `<article class="pen meu">${fig('eq' + i)}
        <h4>${esc(f.nome)}</h4><p class="pen-ap">${apelido(f)}</p>
        <i class="nm-orna" aria-hidden="true"></i>
        <div class="pen-tino"><span aria-hidden="true">${FTINOS[f.tino].ic}</span><b>${FTINOS[f.tino].nome}</b><small>${FTINOS[f.tino].txt}</small></div>
        <div class="fc-papel" role="group" aria-label="Onde ${esc(f.nome)} trabalha"><button type="button" data-papel="${i}:caixa" aria-pressed="${f.papel === 'caixa'}">No caixa</button><button type="button" data-papel="${i}:repor" aria-pressed="${f.papel === 'repor'}">Na prateleira</button></div>
        <p class="tm-sal"><b class="num">${f.sal}</b> contos por dia${f.feitos ? ` · ${f.feitos} ${f.papel === 'caixa' ? 'atendimentos' : 'reposições'}` : ''}</p>
        <button type="button" class="bt-perigo" data-demite="${i}">Dispensar</button>
      </article>`; };
    const vaga = t => `<article class="pen vaga"><span class="ft-sil" aria-hidden="true"></span><h4>Vaga</h4><p class="pen-pers">${t}</p></article>`;
    const ficha = (f, i) => { regGente(f, 'cd' + i); return `<article class="pen">${fig('cd' + i)}
        <h4>${esc(f.nome)}</h4>
        <p class="pen-ap">${apelido(f)}</p>
        <i class="nm-orna" aria-hidden="true"></i>
        <div class="pen-tino"><span aria-hidden="true">${FTINOS[f.tino].ic}</span><b>${FTINOS[f.tino].nome}</b><small>${FTINOS[f.tino].txt}</small></div>
        <p class="pen-pers">${FPERS[f.pers].txt}</p>
        <div class="pen-p">${valorG(f.sal, false, 'contos por dia')}<button type="button" class="prim bt-g" data-contrata="${i}">Contratar</button></div>
      </article>`; };
    if (!merc) return `<div class="ct-fecha"><b>🔒 A equipe abre quando a loja virar Mercadinho</b><i class="nd-bar"><i style="width:${Math.min(100, (S.acum || 0) / ERAS[eraIdx('mercadinho')].de * 100)}%"></i></i><small>faltam <b class="num">${milhar(faltaEra('mercadinho'))}</b> contos de vendas</small></div>`;
    const vagas = []; for (let k = eq.length; k < 2; k++) vagas.push(vaga(k < max ? 'Escolha alguém da peneira aqui embaixo.' : `Abre com o ${bar ? 'terraço' : 'andar'} de cima.`));
    const timeH = `<h3 class="cr-tit">Seu time <small>${eq.length} de ${max}</small></h3><div class="pen-g ${eq.length ? '' : 'so-vagas'}">${eq.map(meu).join('')}${vagas.join('')}</div>`;
    const penH = eq.length >= max ? `<p class="cr-nota">${S.up.andar ? 'Time completo.' : `Time cheio. Com o ${bar ? 'terraço' : 'andar'} de cima cabe mais um.`}</p>`
      : `<h3 class="cr-tit">A peneira de hoje <small>três querem trabalhar com você · passe o mouse e veja o gingado</small></h3><div class="pen-g">${cand.map(ficha).join('')}</div>`;
    return eq.length < max ? penH + timeH : timeH + penH;
  }
  // o bairro em voxel: desenhado uma vez, com pinos por cima
  let MAPIMG = null;
  function mapaImg() {
    if (MAPIMG) return MAPIMG;
    const r = VF.render(MAPA.mundo(), 4, 'meio', 'pixel', true), c = document.createElement('canvas');
    const T = 44, H = r.H + T; c.width = r.W; c.height = H; c.getContext('2d').putImageData(new ImageData(r.data, r.W, r.H), 0, T);
    const pos = ([x, y, z]) => [(r.ox + (x - y) * 4) / r.W * 100, (T + r.oy + ((x + y) / 2 - z) * 4) / H * 100];
    return (MAPIMG = { url: c.toDataURL(), pos, ratio: r.W / H });
  }
  const quadras = id => { const [a, b] = lugar('casa'), [x, y] = lugar(id); return Math.max(1, Math.round((Math.abs(x - a) + Math.abs(y - b)) / 13)); };
  function mapaVoxelImg() {
    const m = mapaImg();
    const marco = Object.entries({ tambau: 'Tambaú', busto: 'Busto de Tamandaré', farol: 'Farol do Cabo Branco' }).map(([k, t]) => { const [x, y] = m.pos(MAPA.MARCO[k]); return `<span class="marco ${k === 'farol' ? 'baixo' : ''}" style="left:${x}%;top:${y}%">${t}</span>`; }).join('');
    const [lx, ly] = m.pos(lugar('casa'));
    const pinos = bairro().map(b => {
      const [x, y] = m.pos(lugar(b.id)), sel = bairroSel === b.id, feito = S.acaoBairro === b.id;
      return `<button type="button" class="pino-v ${sel ? 'sel' : ''} ${b.trava ? 'trava' : ''}" style="left:${x}%;top:${y}%;--c:${b.cor}" data-bai="${b.id}" aria-pressed="${sel}"><i><b>${b.trava ? '$' : feito ? '✓' : '!'}</b></i><span>${b.nome}</span></button>`;
    }).join('');
    return `<div class="mapa-v" style="aspect-ratio:${m.ratio}"><img src="${m.url}" alt="O bairro em voxel, de Tambaú ao Cabo Branco, com a orla, coqueiros, o Busto de Tamandaré e o farol">
      ${marco}<span class="casa-v" style="left:${lx}%;top:${ly}%">Sua ${nomeNeg()}</span>${pinos}</div>`;
  }
  // o mapa do bairro em 3D: gira (arrastar, Q/E nos botões), dá zoom; pinos e nomes acompanham
  const MAPA3 = T3D.novaVista();
  function mapaVoxel() {
    if (!T3D.ok) return mapaVoxelImg();
    MAPA.mundo();
    const P3 = p => p.join(',');
    const marco = Object.entries({ tambau: 'Tambaú', busto: 'Busto de Tamandaré', farol: 'Farol do Cabo Branco' }).map(([k, t]) => `<span class="marco" data-p="${P3(MAPA.MARCO[k])}">${t}</span>`).join('');
    const pinos = bairro().map(b => {
      const sel = bairroSel === b.id, feito = S.acaoBairro === b.id;
      return `<button type="button" class="pino-v ${sel ? 'sel' : ''} ${b.trava ? 'trava' : ''}" data-p="${P3(lugar(b.id))}" style="--c:${b.cor}" data-bai="${b.id}" aria-pressed="${sel}"><i><b>${b.trava ? '$' : feito ? '✓' : '!'}</b></i><span>${b.nome}</span></button>`;
    }).join('');
    const bt = (k, rot, svg) => `<button type="button" class="cam-bt" data-m3="${k}" aria-label="${rot}" title="${rot}"><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg></button>`;
    return `<div class="mapa-v m3d"><canvas class="m3" aria-label="O bairro em 3D, de Tambaú ao Cabo Branco, com a orla, coqueiros, o Busto de Tamandaré e o farol. Arraste para girar."></canvas>
      ${marco}<span class="casa-v" data-p="${P3(lugar('casa'))}">Sua ${nomeNeg()}</span>${pinos}
      ${`<div class="m3-bts">${bt('e', 'Girar o mapa', '<path d="M4 12a8 8 0 1 0 3-6.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M3 3v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')}${bt('n', 'Mapa na posição normal', '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5 M12 12v9 M12 12L4 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>')}${bt('d', 'Girar o mapa', '<path d="M20 12a8 8 0 1 1-3-6.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M21 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')}</div>`}</div>`;
  }
  let antesM = performance.now();
  function atualizaMapa() {
    const cvm = document.querySelector('.mapa-v canvas.m3');
    if (!cvm || !cvm.offsetParent) return false;
    const agora = performance.now(), dt = Math.min(0.1, (agora - antesM) / 1000); antesM = agora;
    const box = cvm.parentElement, w = Math.max(80, Math.round(box.clientWidth / 1.5)), h = Math.max(60, Math.round(box.clientHeight / 1.5));
    if (cvm.width !== w || cvm.height !== h) { cvm.width = w; cvm.height = h; }
    MAPA3.usa(MAPA.mundo()); MAPA3.desenha(cvm, dt);
    for (const el of box.querySelectorAll('[data-p]')) {
      const [x, y, z] = el.dataset.p.split(',').map(Number), [sx, sy] = MAPA3.tela(x, y, z, w, h);
      el.style.left = sx / w * 100 + '%'; el.style.top = sy / h * 100 + '%';
    }
    // celular: começa enquadrado nos pontos; o botão do meio reenquadra (v88: gira e dá zoom como na loja)
    const enq = () => MAPA3.enquadra([lugar('casa'), ...bairro().map(b => lugar(b.id)), ...Object.values(MAPA.MARCO)], cvm.width, cvm.height, 0.22, 0.12);
    if (CEL.on() && box._wh !== w + 'x' + h) { box._wh = w + 'x' + h; enq(); }
    if (!box._ev) {
      box._ev = true;
      if (CEL.on()) {
        // dedos: um gira, dois dão zoom (pinça) e arrastam o mapa
        const dedos = new Map(); let g = null;
        const meio = () => { const v = [...dedos.values()]; return v.length < 2 ? v[0] : { x: (v[0].x + v[1].x) / 2, y: (v[0].y + v[1].y) / 2, d: Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) }; };
        cvm.style.touchAction = 'none';
        cvm.addEventListener('pointerdown', ev => { dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); try { cvm.setPointerCapture(ev.pointerId); } catch (e) { } g = meio(); });
        cvm.addEventListener('pointermove', ev => {
          if (!dedos.has(ev.pointerId)) return; dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
          const m = meio(), q = cvm.getBoundingClientRect(), k = cvm.width / q.width; if (!g || !m) return;
          if (dedos.size >= 2 && g.d) {
            if (m.d > 0) MAPA3.zoomEm(m.d / g.d, (m.x - q.left) / q.width, (m.y - q.top) / q.height, cvm.width, cvm.height);
            MAPA3.arrasta((m.x - g.x) * k, (m.y - g.y) * k, cvm.width);
          } else if (dedos.size === 1) MAPA3.giraLivre((m.x - g.x) * 0.008);
          g = m;
        });
        const solta = ev => { dedos.delete(ev.pointerId); g = meio(); };
        cvm.addEventListener('pointerup', solta); cvm.addEventListener('pointercancel', solta);
        box.querySelector('.m3-bts').addEventListener('click', ev => { const b = ev.target.closest('[data-m3]'); if (!b) return; ev.stopPropagation(); const k = b.dataset.m3; if (k === 'n') { MAPA3.normal(); MAPA3.st.az = MAPA3.st.azAlvo; enq(); } else MAPA3.gira((k === 'e' ? 1 : -1) * Math.PI / 2); });
        return true;
      }
      const ar = { on: false, x: 0, y: 0, moveu: false, pan: false };
      cvm.addEventListener('pointerdown', ev => { ar.on = true; ar.x = ev.clientX; ar.y = ev.clientY; ar.moveu = false; ar.pan = ev.button === 2 || ev.shiftKey; try { cvm.setPointerCapture(ev.pointerId); } catch (e) { } });
      cvm.addEventListener('pointermove', ev => {
        if (!ar.on) return; const dx = ev.clientX - ar.x, dy = ev.clientY - ar.y;
        if (!ar.moveu && Math.hypot(dx, dy) < 4) return; ar.moveu = true;
        const k = cvm.width / cvm.getBoundingClientRect().width;
        if (ar.pan) MAPA3.arrasta(dx * k, dy * k, cvm.width); else MAPA3.giraLivre(dx * 0.008);
        ar.x = ev.clientX; ar.y = ev.clientY; cvm.style.cursor = 'grabbing';
      });
      cvm.addEventListener('pointerup', () => { ar.on = false; cvm.style.cursor = ''; });
      cvm.addEventListener('contextmenu', ev => ev.preventDefault());
      cvm.addEventListener('wheel', ev => { ev.preventDefault(); const q = cvm.getBoundingClientRect(); MAPA3.zoomEm(ev.deltaY < 0 ? 1.12 : 1 / 1.12, (ev.clientX - q.left) / q.width, (ev.clientY - q.top) / q.height, cvm.width, cvm.height); }, { passive: false });
      box.querySelector('.m3-bts').addEventListener('click', ev => { const b = ev.target.closest('[data-m3]'); if (!b) return; ev.stopPropagation(); const k = b.dataset.m3; if (k === 'n') MAPA3.normal(); else MAPA3.gira((k === 'e' ? 1 : -1) * Math.PI / 2); });
    }
    return true;
  }
  function cardBairro(b, comTitulo = true) {
    let card = `${comTitulo ? `<h3>${b.nome}</h3>` : ''}<small class="dist">A ${quadras(b.id)} ${quadras(b.id) === 1 ? 'quadra' : 'quadras'} da sua ${nomeNeg()}</small><p>${b.txt}</p>`;
    if (b.trava) card += heroPonto(true);
    else if (S.acaoBairro === b.id) card += `<p class="mae">Feito. ${b.id === 'parceiros' ? `${S.amanha.conc ? `Eles vão baratear <b>${PROD[S.amanha.conc].nome.toLowerCase()}</b> amanhã. Compre menos disso de madrugada.` : 'Eles não vão fazer promoção amanhã. Pode comprar à vontade.'}` : 'Amanhã você sente o efeito.'}</p>`;
    else card += `<p>${b.efeito}</p><div class="vl-bloco">${b.custo ? valorG(b.custo, S.caixa < b.custo) : '<div class="vl-g"><b>De graça</b></div>'}<button type="button" class="prim bt-g" data-acao="${b.id}" ${S.acaoBairro || S.caixa < b.custo ? 'disabled' : ''}>${b.acao}</button></div>${S.acaoBairro ? '<small class="ja">Já usou a ação de hoje.</small>' : ''}`;
    return card;
  }
  // celular: o mapa é a tela inteira; tocar num ponto abre o pop-up com a ação dele
  function pinoCel(id) {
    const b = bairro().find(x => x.id === id); if (!b) return;
    bairroSel = id;
    document.querySelectorAll('.pino-v').forEach(p => { const on = p.dataset.bai === id; p.classList.toggle('sel', on); p.setAttribute('aria-pressed', on); });
    CEL.janela(b.nome, `<div class="card-b">${cardBairro(b, false)}</div>`, {
      cls: 'cj-bairro',
      clique: ev => { const bt = ev.target.closest('[data-acao],[data-ponto]'); if (!bt || bt.disabled) return; CEL.fechaJanela(); cliqueNoite(ev); if (bt.dataset.acao) pinoCel(id); },
      fim: () => { bairroSel = null; document.querySelectorAll('.pino-v.sel').forEach(p => { p.classList.remove('sel'); p.setAttribute('aria-pressed', 'false'); }); }
    });
  }
  function abaBairro() {
    if (CEL.on()) return `<div class="bairro bairro-cel">${mapaVoxel()}<p class="bai-dica" role="status">${S.acaoBairro ? 'Ação do bairro feita hoje. Amanhã você sente o efeito.' : 'Toque num ponto do mapa. <b>Uma ação por noite.</b>'}</p></div>`;
    const b = bairro().find(x => x.id === bairroSel);
    let card = `<p>Clique num ponto do mapa. Você tem <b>uma ação no bairro por noite</b>.</p>${S.amanha.espiado ? `<p class="mae">${S.amanha.conc ? `Os Parceiros vão baratear <b>${PROD[S.amanha.conc].nome.toLowerCase()}</b> amanhã.` : 'Os Parceiros não vão fazer promoção amanhã.'}</p>` : ''}`;
    if (b) {
      card = `<h3>${b.nome}</h3><small class="dist">A ${quadras(b.id)} ${quadras(b.id) === 1 ? 'quadra' : 'quadras'} da sua ${nomeNeg()}</small><p>${b.txt}</p>`;
      if (b.trava) card += heroPonto(true);
      else if (S.acaoBairro === b.id) card += `<p class="mae">Feito. ${b.id === 'parceiros' ? `${S.amanha.conc ? `Eles vão baratear <b>${PROD[S.amanha.conc].nome.toLowerCase()}</b> amanhã. Compre menos disso de madrugada.` : 'Eles não vão fazer promoção amanhã. Pode comprar à vontade.'}` : 'Amanhã você sente o efeito.'}</p>`;
      else card += `<p>${b.efeito}</p><div class="vl-bloco">${b.custo ? valorG(b.custo, S.caixa < b.custo) : '<div class="vl-g"><b>De graça</b></div>'}<button type="button" class="prim bt-g" data-acao="${b.id}" ${S.acaoBairro || S.caixa < b.custo ? 'disabled' : ''}>${b.acao}</button></div>${S.acaoBairro ? '<small class="ja">Já usou a ação de hoje.</small>' : ''}`;
    }
    const perto = bairro().map(x => [x, quadras(x.id)]).sort((a, c) => a[1] - c[1]).map(([x, q]) => `<li><button type="button" data-bai="${x.id}" class="${x.id === bairroSel ? 'sel' : ''}"><i style="--c:${x.cor}"></i>${x.nome}<small>${q} ${q === 1 ? 'quadra' : 'quadras'}${x.trava ? ' · à venda' : ''}</small></button></li>`).join('');
    return `<div class="bairro">${mapaVoxel()}<div class="lado-b"><div class="card-b">${card}</div><div class="perto"><h4>Perto de você</h4><ul>${perto}</ul></div></div></div>`;
  }
  // ===== celular, noite "Dia" (Gustavo 11/12): o resumo é o dinheiro (lucro e saldo, com o gráfico da semana);
  // o resto vira uma grade de blocos que abrem em janela; a dica da Mainha é um pop-up; as fofocas ficam para o Dormir
  const ICO_BL = {
    gav: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3 13h18M10 16.5h4M6 9l2-5h8l2 5"/>',
    fre: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.6 3-5.6 6-5.6s5.4 2 6 5.6"/><circle cx="17.5" cy="9" r="2.4"/><path d="M15.5 14.6c3 .2 4.9 2 5.5 5"/>',
    sem: '<ellipse cx="12" cy="13.5" rx="8" ry="6"/><path d="M8.5 8.5 7 5l3.6 2.2M16 12.5h.01M4 13.5H2.5M12 7.5V6"/>',
    pra: '<path d="M3 6h18M3 13h18M3 20h18"/><rect x="5" y="8" width="4" height="5"/><rect x="11" y="9" width="4" height="4"/><rect x="7" y="15" width="4" height="5"/>',
    time: '<circle cx="12" cy="7.5" r="3.2"/><path d="M5 20c.7-4 3.5-6.2 7-6.2s6.3 2.2 7 6.2"/>',
    contas: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'
  };
  function graficoSaldo() {
    const H = S.hist.slice(-7); if (!H.length) return '';
    let acc = Math.round(S.caixa); const sal = [];
    for (let i = S.hist.length - 1; i >= 0; i--) { const x = S.hist[i]; sal.unshift(x.saldo != null ? x.saldo : acc); acc = (x.saldo != null ? x.saldo : acc) - (x.receita + (x.recebido || 0) - x.compras - (x.gastos || 0)); }
    const ini = acc, pts = sal.slice(-7); pts[pts.length - 1] = Math.round(S.caixa);
    const serie = (S.hist.length <= 7 ? [ini] : []).concat(pts), rot = (S.hist.length <= 7 ? ['início'] : []).concat(H.map(x => DIAS[x.ds != null ? x.ds : 0].slice(0, 3)));
    const W = 300, Hh = 96, px = 14, py = 16, lo = Math.min(0, ...serie), hi = Math.max(1, ...serie), n = serie.length;
    const P = serie.map((v, i) => [px + (n === 1 ? (W - 2 * px) / 2 : i * (W - 2 * px) / (n - 1)), py + (1 - (v - lo) / (hi - lo || 1)) * (Hh - 2 * py)]);
    let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; }
    const zero = py + (1 - (0 - lo) / (hi - lo || 1)) * (Hh - 2 * py), ult = P[n - 1];
    return `<div class="gs" data-n="${n}"><svg viewBox="0 0 ${W} ${Hh + 18}" preserveAspectRatio="none" aria-label="Saldo dia a dia: ${serie.join(', ')} contos">
      <defs><linearGradient id="gsA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f9a4c" stop-opacity=".28"/><stop offset="1" stop-color="#3f9a4c" stop-opacity="0"/></linearGradient></defs>
      ${lo < 0 ? `<line x1="0" x2="${W}" y1="${zero.toFixed(1)}" y2="${zero.toFixed(1)}" class="gs-zero"/>` : ''}
      <path class="gs-area" d="${d} L${ult[0].toFixed(1)},${Hh} L${P[0][0].toFixed(1)},${Hh} Z"/>
      <path class="gs-linha" d="${d}"/>
      ${P.slice(0, -1).map(p => `<circle class="gs-p" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.2"/>`).join('')}
      ${rot.map((t, i) => `<text x="${P[i][0].toFixed(1)}" y="${Hh + 14}" class="gs-t ${i === n - 1 ? 'hoje' : ''}">${i === n - 1 ? 'hoje' : t}</text>`).join('')}
      <g class="gs-moeda" transform="translate(${ult[0].toFixed(1)},${ult[1].toFixed(1)})"><circle r="8"/><circle r="4.5" class="gs-m2"/></g>
    </svg></div>`;
  }
  function diaCel() {
    const nd = painel.querySelector('.nd2'), man = nd.querySelector('.nd2-man');
    const lucroTxt = (nd.querySelector('.nd2-lucro b') || {}).textContent || '0', neg = /^[−-]/.test(lucroTxt.trim());
    const fo = nd.querySelector('details.fofo'); noiteCel.corpoA = fo ? fo.querySelector('.amb-corpo').innerHTML : ''; if (fo) fo.remove();
    // a dica do dia vira um pop-up da Mainha (uma vez por noite)
    const pais = man && man.querySelector('.nd2-pais');
    if (pais && S.fech && !S.fech.maeVista) {
      S.fech.maeVista = true;
      const img = pais.querySelector('img').src, quem = pais.querySelector('small').textContent, q = pais.querySelector('q').textContent, dica = pais.querySelector('p').textContent;
      setTimeout(() => CEL.janela(quem, `<div class="mae-pop"><img src="${img}" alt=""><div class="mae-bal"><q>${esc(q)}</q><p>${esc(dica)}</p></div></div>`, { cls: 'cj-mae', pe: `<button type="button" class="prim cj-ok">Tá certo, ${esc(quem)}</button>`, clique: e2 => { if (e2.target.closest('.cj-ok')) CEL.fechaJanela(); } }), 450);
    }
    const res = el('section', 'nd3-res');
    res.innerHTML = `<div class="nd3-nums"><div><b class="num ${neg ? 'neg' : 'pos'}">${esc(lucroTxt.trim())}</b><small>lucro de hoje</small></div><i aria-hidden="true"></i><div><b class="num ${S.caixa < 0 ? 'neg' : ''}">${milhar(S.caixa)}</b><small>no banco</small></div></div>${graficoSaldo()}`;
    if (man) man.replaceWith(res); else nd.prepend(res);
    // a moeda corre do dia anterior até hoje, desenhando a linha
    const linha = res.querySelector('.gs-linha'), moeda = res.querySelector('.gs-moeda');
    if (linha && moeda && !reduz && !OPC.calmo && noiteCel.moedaDia !== S.dia) {
      noiteCel.moedaDia = S.dia;
      const L = linha.getTotalLength(), n = +res.querySelector('.gs').dataset.n, L0 = n > 1 ? L * (n - 2) / (n - 1) : 0;
      linha.style.strokeDasharray = L; linha.style.strokeDashoffset = L - L0;
      const t0 = performance.now(), pas = t => { const k = Math.min(1, (t - t0 - 350) / 1300); if (k < 0) return requestAnimationFrame(pas); const e = 1 - Math.pow(1 - k, 3), l = L0 + (L - L0) * e, pt = linha.getPointAtLength(l);
        moeda.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`); linha.style.strokeDashoffset = L - l; if (k < 1) requestAnimationFrame(pas); else { linha.style.strokeDasharray = 'none'; SOM.fx('moeda'); } };
      requestAnimationFrame(pas);
    }
    // os blocos viram uma grade 2 × N; tocar abre o detalhe numa janela
    const grade = el('div', 'nd3-grade'), blocos = [...nd.querySelectorAll(':scope > .nd2-b:not(.nd3-res)')], ct = nd.querySelector('details.nd2-contas');
    const tile = (k, tit, big, sub, abre) => { const b = el('button', 'nd3-t nd3-' + k); b.type = 'button';
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO_BL[k] || ICO_BL.contas}</svg><span class="nd3-k">${esc(tit)}</span><b class="num">${esc(big)}</b><small>${esc(sub)}</small>`; b.onclick = ev => { ev.stopPropagation(); abre(); }; return b; };
    for (const a of blocos) {
      const k = a.classList.contains('nd2-gav') ? 'gav' : a.classList.contains('nd2-fre') ? 'fre' : a.classList.contains('nd2-sem') ? 'sem' : a.classList.contains('nd2-pra') ? 'pra' : 'time';
      const h3 = a.querySelector('h3'), tit = a.dataset.tit || (h3 ? h3.textContent : '');
      const html = a.outerHTML; a.remove();
      grade.append(tile(k, tit, a.dataset.big || a.dataset.resumo || '', a.dataset.sub || '', () => { const j = CEL.janela(tit, `<div class="nd2 nd3-j">${html}</div>`, { cls: 'cj-bloco cj-b-' + k }); if (k === 'sem') j.closest('.cj') && j.closest('.cj').classList.add('alta'); const hh = j.querySelector('.nd2-b > h3'); if (hh && !a.dataset.tit) hh.remove(); if (window.VIT) VIT.liga(j, ehBarraca() ? 'barraca' : 'bodega'); }));
    }
    if (ct) { const corpoC = [...ct.children].filter(x => x.tagName !== 'SUMMARY').map(x => x.outerHTML).join(''); ct.remove();
      grade.append(tile('contas', 'As contas', 'Ver', 'tudo que entrou e saiu', () => CEL.janela('As contas de hoje', `<div class="nd2-contas">${corpoC}</div>`, { cls: 'cj-contas' }))); }
    res.after(grade);
  }
  // ===== caderninho: cada devedor com a cara dele, e cobrar vira uma cena =====
  const COB = {
    'Dona Socorro': { paga: ['Tá aqui, tintim por tintim. Socorro não deve a ninguém!', 'Vixe, tinha esquecido! Tome, e me desculpe.'], enrola: ['Amanhã sem falta. Palavra de Socorro!', 'Ai, deixei a carteira na bolsa da missa…'], perdoa: 'Deus lhe pague em dobro!' },
    'Seu Biu': { paga: ['Tá bom, tá bom… mas o gelo de ontem tava mole, visse?', 'Eita, tu tem memória de elefante!'], enrola: ['Semana que vem, juro pelo Botafogo!', 'O bar tá fraco, mas o São João vem aí!'], perdoa: 'Rapaz… a primeira lá no bar é por minha conta!' },
    'Zefa': { paga: ['Pago, mas vou contar pra rua toda que tu cobra!', 'Tome. E tu já soube da filha de Lucicleide?'], enrola: ['Tô esperando o Pix do meu cunhado.', 'Hoje não, que hoje é dia de novela.'], perdoa: 'Ave Maria, vou espalhar que tu é um anjo!' },
    'Lucicleide': { paga: ['Tá aqui, certinho. Tava até com vergonha.', 'Toma, que o salário caiu hoje!'], enrola: ['Ixe, gastei tudo no material da escola…', 'Na sexta, prometo de pé junto!'], perdoa: 'Tu é demais! Amanhã trago um bolo.' }
  };
  const COB_GERAL = {
    paga: ['Tá certo, tá certo… toma aí.', 'Eita, achei que tu tinha esquecido!', 'Pago, né? Fazer o quê.', 'Vixe, cobrou na frente de todo mundo…', 'Toma, mas me dá um desconto na próxima!'],
    enrola: ['Semana que vem, sem falta!', 'Juro por Nossa Senhora que pago sexta.', 'O dinheiro tá preso no banco, acredita?', 'Hoje não dá, que o ônibus subiu.', 'Deixa eu ver… só tenho um botão e uma bala.'],
    perdoa: ['Ô, Deus lhe pague!', 'Tu é gente boa demais!', 'Vou falar bem de tu pra rua toda!']
  };
  function specDev(d) {
    if (d.spec) return d.spec;
    const f = Object.values(FIXOS).find(x => x.nome === d.nome); if (f) return (d.spec = f.spec);
    // freguês antigo sem cara salva: a cara sai sempre a mesma para o mesmo nome
    let sd = [...d.nome].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7); const r0 = Math.random;
    Math.random = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
    try { d.spec = specAleatorio(); } finally { Math.random = r0; }
    return d.spec;
  }
  const ROSTO1 = {};
  function rostoDev(spec) {
    const k = JSON.stringify(spec); if (ROSTO1[k]) return ROSTO1[k];
    if (FRAMES[k]) return (ROSTO1[k] = FRAMES[k][2]);
    const c = T3D.ok && T3D.retrato(k, () => G3.partes(spec), YAW['+y'], 40, 0.12);
    if (!c) return (ROSTO1[k] = retratoURL(spec, '+y', 8));
    const h = Math.round(c.height * 0.5), o = document.createElement('canvas'); o.width = c.width; o.height = h; o.getContext('2d').drawImage(c, 0, 0);
    return (ROSTO1[k] = o.toDataURL());
  }
  const CARIMBO = { pago: 'PAGO', adiado: 'ADIADO', perdoado: 'PERDOADO' };
  function abaCaderno() {
    const tot = S.caderno.filter(d => !d.pago).reduce((a, d) => a + d.valor, 0);
    const linha = (d, i) => {
      const f = feitoCaderno[i], dias = d.dias === 1 ? 'dia' : 'dias';
      return `<li class="cd3 ${f ? f.tipo : ''}" data-i="${i}">
        <span class="cd3-rosto"><img src="${rostoDev(specDev(d))}" alt=""></span>
        <span class="cd3-n"><b>${esc(d.nome)}</b><small>${f ? esc(f.txt) : `pendurou há ${d.dias} ${dias}`}</small></span>
        <b class="num cd3-v">${d.valor}<small>contos</small></b>
        ${f ? `<span class="cd3-carimbo">${CARIMBO[f.tipo]}</span>${f.fala ? `<q class="cd3-fala">${esc(f.fala)}</q>` : ''}`
          : `<span class="ops"><button type="button" class="cd3-cob" data-cob="${i}">Cobrar</button><button type="button" data-per="${i}" class="nao">Perdoar</button></span>`}
      </li>`;
    };
    if (CEL.on()) {
      // v88 celular: menos texto, sem caixa em volta; o total na rua em destaque e a regra em duas etiquetas
      const n = S.caderno.filter(d => !d.pago).length;
      return `<div class="cad3 cad-cel"><div class="cad-resumo"><b class="num">${tot}</b><small>contos na rua · ${n} ${n === 1 ? 'pessoa' : 'pessoas'}</small></div>
        <p class="cad-regra"><span><b>Cobrar</b> dinheiro, −fama</span><span><b>Perdoar</b> +fama</span></p>
        <ul>${S.caderno.length ? S.caderno.map(linha).join('') : '<li class="vazio">Ninguém pendurado. Por enquanto.</li>'}</ul>
        <p class="cad-nota">Quem não é cobrado às vezes paga sozinho. Fiado novo só amanhã.</p></div>`;
    }
    return `<p class="nt-mae">Cobrar traz o dinheiro, mas a rua não gosta (−fama). Perdoar dá fama. Quem não é cobrado às vezes paga sozinho de noite.</p>
      <div class="cad3"><p class="cad3-cab"><span>Fiado só amanhã</span><span>${S.caderno.filter(d => !d.pago).length} na lista</span></p>
      <ul>${S.caderno.length ? S.caderno.map(linha).join('') : '<li class="vazio">Ninguém pendurado. Por enquanto.</li>'}</ul>
      ${tot ? `<p class="cd-tot">Na rua: <b class="num">${tot}</b> contos</p>` : ''}</div>`;
  }
  // a cena: o freguês cresce, olha pros lados, e reage (paga reclamando, enrola, ou agradece)
  let cobrando = false;
  function cenaCobra(i, tipo, fala, valor) {
    const li = painel.querySelector(`.cd3[data-i="${i}"]`), fim = () => { cobrando = false; desenhaNoite(); hud(); };
    if (!li || reduz || OPC.calmo) { SOM.fx(tipo === 'adiado' ? 'erro' : tipo === 'pago' ? 'moeda' : 'nota'); return fim(); }
    cobrando = true;
    const img = li.querySelector('.cd3-rosto img'), fr = framesRosto(specDev(S.caderno[i])), bt = li.querySelector(tipo === 'perdoado' ? '[data-per]' : '[data-cob]');
    li.classList.add('cena'); SOM.fx('clique');
    let k = 0; const olha = setInterval(() => { img.src = fr[[1, 3, 0, 4, 2][k++ % 5]]; }, 190);
    setTimeout(() => {
      clearInterval(olha); img.src = fr[2];
      const bal = document.createElement('q'); bal.className = 'cd3-bal'; bal.textContent = fala; li.append(bal);
      li.classList.add(tipo);
      if (tipo === 'pago') {
        const para = $('.nt-banco b'), de = centro(img);
        for (let j = 0; j < Math.min(6, 2 + Math.round(valor / 4)); j++) voa([de[0] + rnd(-12, 12), de[1] + rnd(-8, 8)], para ? centro(para) : centro($('#hCaixa')), '<i class="moeda"></i>', j * 80, 'm');
        SOM.fx('moedaRoda'); somResultado('bom');
        if (para) setTimeout(() => { const de0 = +para.textContent || 0, alvo = Math.round(S.caixa), t0 = performance.now(); const pas = t => { const q = Math.min(1, (t - t0) / 600); para.textContent = Math.round(de0 + (alvo - de0) * q); if (q < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); bate(para, 'pula'); }, 650);
      } else if (tipo === 'adiado') {
        if (bt) bt.classList.add('quebra'); SOM.fx('erro'); somResultado('mau');
      } else {
        for (let j = 0; j < 6; j++) { const c = document.createElement('i'); c.className = 'cd3-cor'; c.textContent = '♥'; c.style.left = (20 + j * 9) + 'px'; c.style.animationDelay = j * 90 + 'ms'; li.append(c); }
        SOM.fx('nota'); somResultado('bom');
      }
    }, 1000);
    setTimeout(fim, 3600);
  }
  const specFig = id => { const r = RAROS.find(x => x.id === id); return r ? { ...TIPO_SPEC.comum, ...r.spec } : FIXOS[id] ? FIXOS[id].spec : TIPO_SPEC[id]; };
  const nomeFig = id => (ALBUM.flatMap(a => a.figs).find(f => f[0] === id) || [id, id])[1];
  function pagFolhetos() {
    const vis = META.lidos || {}, n = CARTAS.filter(c => vis[c.id]).length;
    const fl = c => vis[c.id]
      ? `<figure class="fig fl-fig fl-${c.rar}" style="--papel:${c.rar === 'comum' ? '#ece5d2' : c.papel}" title="${esc(c.bom)}"><div class="fig-im"><img src="${arteCarta(c)}" alt=""></div><figcaption><b>${esc(c.titulo)}</b><small>${esc(c.bom)}${vis[c.id] > 1 ? ` · levou ${vis[c.id]} vezes` : ''}</small></figcaption></figure>`
      : `<figure class="fig falta fl-fig fl-${c.rar}"><div class="fig-im"><span class="fl-q">?</span></div><figcaption><b>???</b><small>Leve da banca pra colar.</small></figcaption></figure>`;
    return `<section class="alb-pg fl-pg"><header><h4>Folhetos de cordel</h4><span class="num">${n}/${CARTAS.length}</span></header>
      <p class="fl-exp">Só entra aqui o folheto que você levou. Os que ficaram na banca voltam em outros dias.</p>
      ${['mitica', 'rara', 'comum'].map(r => `<h5>${{ mitica: 'Míticos', rara: 'Raros', comum: 'Comuns' }[r]} <small>${CARTAS.filter(c => c.rar === r && vis[c.id]).length}/${CARTAS.filter(c => c.rar === r).length}</small></h5><div class="alb-figs">${CARTAS.filter(c => c.rar === r).map(fl).join('')}</div>`).join('')}</section>`;
  }
  function abaAlbum() {
    const tot = ALBUM.reduce((a, p) => a + p.figs.length, 0), tem = Object.keys(META.album).length;
    const pag = p => {
      const cheia = paginaCheia(p.id), n = p.figs.filter(f => temFig(f[0])).length;
      return `<section class="alb-pg${cheia ? ' cheia' : ''}${p.figs.length > 4 ? ' larga' : ''}"><header><h4>${esc(p.nome)}</h4><span class="num">${n}/${p.figs.length}</span></header>
        <div class="alb-figs">${p.figs.map(([id, nome, txt]) => {
          const ok = temFig(id), src = retratoURL(specFig(id), '+y', 3);
          return `<figure class="fig${ok ? '' : ' falta'}${p.id === 'raros' ? ' rara' : ''}"><div class="fig-im"><img src="${src}" alt=""></div><figcaption><b>${ok ? esc(nome) : '???'}</b><small>${esc(ok ? txt : p.id === 'raros' ? 'Aparece de vez em quando, a partir do 3º dia.' : 'Atenda pra colar.')}</small></figcaption></figure>`;
        }).join('')}</div>
        <p class="alb-bonus">${cheia ? '✓ ' : 'Página completa: '}${esc(p.bonus)}</p></section>`;
    };
    const dito = x => {
      const ok = sab(x.id), [a, b] = x.prog();
      return `<li class="${ok ? 'ok' : ''}"><q>${esc(x.dito)}</q><small>${ok ? esc(x.efeito) : esc(x.cond)}</small>${ok ? '<span class="sab-ok">aprendido</span>' : `<span class="sab-pr"><i style="width:${Math.min(100, a / b * 100)}%"></i></span><span class="num sab-n">${Math.min(a, b)}/${b}</span>`}</li>`;
    };
    return `<div class="album"><div class="alb-livro"><p class="alb-top">Álbum de fregueses <b class="num">${tem}/${tot}</b> <small>As figurinhas ficam para sempre, mesmo depois de falir.</small></p>${ALBUM.map(pag).join('')}${pagFolhetos()}</div>
      <aside class="sab"><h4>Sabedoria de Mainha</h4><p>Conselhos que você aprende jogando. Valem em toda partida nova.</p><ul>${SABEDORIA.map(dito).join('')}</ul></aside></div>`;
  }
  const TIT_N = {
    dia: ['Como foi o dia', 'O que vem amanhã, e as contas de hoje: o que entrou, o que saiu e o que dá para melhorar.'],
    amanha: ['Amanhã', 'O que vem por aí: a previsão, as fofocas do bairro e o próximo passo da loja.'],
    melhorar: ['Melhorar a loja', 'O que você compra hoje já aparece na loja amanhã cedo.'],
    equipe: ['Escalação', 'Monte o time: quem segura o caixa e quem corre na prateleira.'],
    bairro: ['Bairro', 'Uma ação por noite: anúncio na rádio, ajudar a quadrilha, espiar a concorrência…'],
    caderno: ['Caderninho', 'Quem levou fiado e ainda não pagou.'],
    album: ['Álbum', 'Figurinhas de fregueses e conselhos de Mainha. Ficam para sempre, mesmo depois de falir.']
  };
  function desenhaNoite() {
    const PR = proxPasso(), fimSemana = PR.semanas > 0 && PR.passo === 1, pula = PR.passo > 1;
    if (!TIT_N[abaNoite]) abaNoite = 'dia';
    const corpo = { dia: abaDia, melhorar: abaMelhorar, equipe: abaEquipe, bairro: abaBairro, caderno: abaCaderno, album: abaAlbum }[abaNoite]();
    salva();
    const i = ABAS_N.findIndex(x => x[0] === abaNoite), prox = ABAS_N[i + 1];
    const nav = ABAS_N.map(([id, t], k) => { const [st, cl] = statusAba(id); return `<button type="button" role="tab" data-aba="${id}" aria-selected="${abaNoite === id}"><span class="nv-i">${svgI(id)}</span><span class="nv-t"><b>${t}</b><small class="${cl}">${st}</small></span></button>`; }).join('');
    const falta = Math.max(0, CONTA - S.caixa);
    if (CEL.on()) { noiteCel(corpo, fimSemana, pula, PR); avisos = []; return; }
    abre(`<aside class="nt-lado">
        <div class="nt-cab"><p class="nt-k">Noite de dono</p><p class="nt-d">${DIAS[diaSemana()]}, ${fmtData(S.data)} · dia ${S.dia}</p></div>
        <nav class="nt-nav" role="tablist">${nav}</nav>
        <div class="nt-banco"><small>No banco</small><b class="num ${S.caixa < 0 ? 'neg' : ''}">${Math.round(S.caixa)}</b><span>${pula ? `Próximo dia: ${fmtData(S.data + PR.passo, true)} · ${PR.aluguel ? `aluguel de ${PR.aluguel}` : 'sem aluguel'}` : fimSemana ? `Amanhã vence a conta de ${CONTA}` : `Conta de ${CONTA} no domingo`}${pula ? '' : falta ? ` · faltam ${Math.round(falta)}` : ' · garantida'}</span><i class="nd-bar"><i style="width:${Math.max(0, Math.min(100, S.caixa / CONTA * 100))}%"></i></i></div>
        <div class="nt-bts"><button type="button" class="bt-sec" id="bOlha">Olhar a loja</button><button type="button" class="prim" id="bDorme">${fimSemana ? 'Fechar a semana' : 'Dormir'}</button></div>
      </aside>
      <main class="nt-main">
        <header class="nt-h"><h2>${abaNoite === 'dia' ? `${esc(nomeLoja())} fechou` : TIT_N[abaNoite][0]}</h2><p>${TIT_N[abaNoite][1]}</p></header>
        <div class="nt-corpo">${corpo}</div>
        <footer class="nt-pe"><nav class="pg-nav" hidden aria-label="Páginas"></nav>
          ${prox ? `<button type="button" class="nt-prox" data-aba="${prox[0]}">${prox[1]} <span aria-hidden="true">›</span></button>` : `<button type="button" class="prim nt-prox" id="bDorme2">${fimSemana ? 'Fechar a semana' : pula ? `Pular para ${fmtData(S.data + PR.passo)}` : 'Dormir'} <span aria-hidden="true">›</span></button>`}</footer>
      </main>`, '#nada');
    painel.classList.add('nt');
    if (window.VIT) VIT.liga(painel, ehBarraca() ? 'barraca' : 'bodega');
    { const m = painel.querySelector('.nt-main'); if (m && desenhaNoite.aba === abaNoite) m.scrollTop = desenhaNoite.rol || 0; desenhaNoite.aba = abaNoite; if (m) m.onscroll = () => { desenhaNoite.rol = m.scrollTop; }; }
    avisos = [];
    { const sg = painel.querySelector('.nt-corpo > .nm-seg'); if (sg) painel.querySelector('.nt-corpo').before(sg); }   // as abas de Melhorar ficam fixas em cima, fora das páginas
    { const chave = abaNoite + (abaNoite === 'melhorar' ? subMel : ''), pg = () => paginador(painel.querySelector('.nt-corpo'), painel.querySelector('.pg-nav'), chave);
      pg(); setTimeout(pg, 120); painel.querySelectorAll('.nt-corpo img').forEach(im => { if (!im.complete) im.addEventListener('load', pg, { once: true }); });
      painel.querySelectorAll('.nt-corpo details').forEach(d => d.addEventListener('toggle', () => setTimeout(pg, 30))); }
    { const fo = painel.querySelector('details.fofo'); if (fo) fo.ontoggle = () => { fofoAberta = fo.open; }; }
    painel.onclick = cliqueNoite;
    painel.onkeydown = teclaNoite;
  }
  // clique de qualquer botão da noite (computador e celular)
  function cliqueNoite(ev) {
      const PR = proxPasso(), fimSemana = PR.semanas > 0 && PR.passo === 1, pula = PR.passo > 1;
      const g = ev.target.closest('[data-bai]');
      if (g && CEL.on() && g.dataset.bai !== 'loja') return pinoCel(g.dataset.bai);
      if (g) { bairroSel = g.dataset.bai === 'loja' ? null : g.dataset.bai; if (g.dataset.bai === 'loja') { abaNoite = 'melhorar'; subMel = 'crescer'; } return desenhaNoite(); }
      const b = ev.target.closest('button'); if (!b) return;
      const h = S.hist[S.hist.length - 1];
      if (b.dataset.aba) { abaNoite = b.dataset.aba; if (b.dataset.sub) subMel = b.dataset.sub; desenhaNoite.rol = 0; for (const k in PAG) if (k.startsWith(abaNoite)) PAG[k] = 0; }
      else if (b.dataset.sub) { subMel = b.dataset.sub; }
      else if (b.dataset.nl) { if (b.dataset.nl === 'dado') S.nomeLoja = sorteiaNome(); else { const v = $('#nlIn').value.trim().replace(/\s+/g, ' '); if (v) { S.nomeLoja = v.slice(0, 28); SOM.fx('compra'); } } }
      else if (b.dataset.cob != null) {
        if (cobrando) return;
        const i = +b.dataset.cob, d = S.caderno[i], fx = COB[d.nome];
        if (Math.random() < d.conf) { S.caixa += d.valor; h.recebido += d.valor; d.pago = true; mudaFama(-2); feitoCaderno[i] = { tipo: 'pago', txt: 'Pagou, meio sem graça · −2 de fama', fala: pick((fx || COB_GERAL).paga) }; }
        else { mudaFama(S.up.plantas ? -2 : -3); feitoCaderno[i] = { tipo: 'adiado', txt: `Ficou pra semana que vem · −${S.up.plantas ? 2 : 3} de fama`, fala: pick((fx || COB_GERAL).enrola) }; }
        return cenaCobra(i, feitoCaderno[i].tipo, feitoCaderno[i].fala, d.valor);
      } else if (b.dataset.per != null) {
        if (cobrando) return;
        const i = +b.dataset.per, d = S.caderno[i], fx = COB[d.nome]; d.pago = true; mudaFama(4);
        feitoCaderno[i] = { tipo: 'perdoado', txt: 'Perdoado · +4 de fama, a rua comentou', fala: fx ? fx.perdoa : pick(COB_GERAL.perdoa) };
        return cenaCobra(i, 'perdoado', feitoCaderno[i].fala, d.valor);
      } else if (b.dataset.ponto) {
        if (S.ponto2 || S.caixa < PONTO2) return;
        S.caixa -= PONTO2; h.gastos += PONTO2; S.ponto2 = { neg: outroNeg(), desde: S.dia, hist: [] }; mudaFama(5); SOM.fx('compra'); celebrar = 'ponto';
        recado(outroNeg() === 'barraca' ? 'Painho' : 'Mainha', outroNeg() === 'barraca' ? 'Deixa a barraca comigo, que eu entendo de sol!' : 'Deixa a bodega comigo, que eu conheço essa freguesia toda!');
      } else if (b.dataset.deck) {
        if (S.up.deck || S.caixa < DECK) return;
        S.caixa -= DECK; h.gastos += DECK; S.up.deck = true; S.compradas.push('deck'); celebrar = 'deck'; SOM.fx('compra'); invalidar(); preparaCanvas();
      } else if (b.dataset.andar) {
        if (S.up.andar || S.caixa < ANDAR || !temEra('mercadinho')) return;
        S.caixa -= ANDAR; h.gastos += ANDAR; S.up.andar = true; S.compradas.push('andar'); celebrar = 'andar'; mudaFama(8); SOM.fx('compra'); invalidar(); preparaCanvas();
      } else if (b.dataset.contrata != null) {
        const f = candidatos()[+b.dataset.contrata]; if (!f || (S.equipe || []).length >= maxEquipe()) return;
        S.equipe = (S.equipe || []).concat({ ...f, feitos: 0 }); S.cand.l = S.cand.l.filter(x => x !== f); SOM.fx('compra'); celebrar = null;
        recado(f.nome, pick(['Pode deixar comigo, patrão!', 'Começo amanhã cedinho!', 'Vixe, obrigado pela chance!']));
      } else if (b.dataset.papel) {
        const [i, papel] = b.dataset.papel.split(':'); if (S.equipe[+i]) S.equipe[+i].papel = papel;
      } else if (b.dataset.demite != null) {
        const f = S.equipe[+b.dataset.demite]; if (!f) return; S.equipe.splice(+b.dataset.demite, 1); mudaFama(-2); recado(f.nome, 'Tá certo… se precisar, me chama.');
      } else if (b.dataset.mel) {
        const m = MEL().find(x => x.id === b.dataset.mel);
        S.caixa -= m.custo; h.gastos += m.custo; SOM.fx('compra'); S.up[m.id] = true; S.compradas.push(m.id); celebrar = m.id; invalidar(); preparaCanvas();
        if (m.id === 'pintura') mudaFama(8); if (m.id === 'plantas') mudaFama(4);
      } else if (b.dataset.casa) {
        if (S.caixa < CASA || S.up.casa) return;
        S.caixa -= CASA; h.gastos += CASA; SOM.fx('compra'); S.up.casa = true; S.compradas.push('casa'); celebrar = 'casa'; mudaFama(5); invalidar(); preparaCanvas();
      } else if (b.dataset.maq) {
        const m = b.dataset.maq, q = MAQ[m];
        S.caixa -= q.custo; h.gastos += q.custo; SOM.fx('compra'); ativaMaquina(m); S.compradas.push(m); celebrar = m; invalidar(); preparaCanvas();
      } else if (b.dataset.acao) {
        const a = BAIRRO.find(x => x.id === b.dataset.acao);
        S.caixa -= a.custo; h.gastos += a.custo; S.acaoBairro = a.id;
        if (a.id === 'radio') S.amanha.radio = true;
        if (a.id === 'quadrilha') { S.amanha.festa = true; mudaFama(3); }
        if (a.id === 'atacarejo') S.amanha.atacarejo = true;
        if (a.id === 'parceiros') S.amanha.espiado = true;
      } else if (b.id === 'bOlha') { return olhaLoja(); }
      else if (b.id === 'bDorme' || b.id === 'bDorme2') {
        S.caderno = S.caderno.filter(d => !d.pago); painel.onclick = null; S.inaugurar = (S.compradas || []).slice();
        if (pula) return enquantoIsso(PR);
        if (fimSemana) return conta();
        avancaData(1); S.dia++; preparo(); return;
      }
      desenhaNoite(); hud();
      if (celebrar) { const c = painel.querySelector(`[data-card="${celebrar}"]`); celebrar = null; if (c) { if (!CEL.on()) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); bate(c, 'comprou'); if (window.VIT) VIT.pula(c.dataset.card); setTimeout(() => confete0({ __tela: centro(c.querySelector('.nm-foto') || c) }, 22), 120); SOM.fx('zabumba'); } }
  }
  function teclaNoite(ev) { if (ev.key === 'Enter' && ev.target.id === 'nlIn') { ev.preventDefault(); return painel.querySelector('[data-nl=ok]').click(); } if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('[data-bai]')) { ev.preventDefault(); ev.target.closest('[data-bai]').dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  }
  // ===== a noite no celular: tela cheia, barras que abrem uma por vez, janelas para Amanhã e Ver as contas,
  // barra do banco com Dormir e, embaixo, a navegação de 5 (Dia, Melhorar, Equipe, Bairro, Mais)
  // v88: Equipe entra como chip dentro de Melhorar; o centro da barra é o botão de ir para o próximo dia
  const NAV_CEL = [['dia', 'Dia'], ['melhorar', 'Melhorar'], ['prox', ''], ['bairro', 'Bairro'], ['mais', 'Mais']];
  const SVG_PROX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5v15l11-7.5z" fill="currentColor"/><rect x="18" y="4.5" width="2.6" height="15" rx="1" fill="currentColor"/></svg>';
  let carMel = {};
  function noiteCel(corpo, fimSemana, pula, PR) {
    const maisOn = abaNoite === 'caderno' || abaNoite === 'album';
    const dorme = fimSemana ? 'Domingo' : pula ? 'Pular' : 'Amanhã';
    const dormeL = fimSemana ? 'Fechar a semana' : pula ? `Pular para ${fmtData(S.data + PR.passo, true)}` : 'Ir para amanhã';
    const nav = NAV_CEL.map(([id, t]) => id === 'prox'
      ? `<button type="button" class="nv-prox" id="bDorme" aria-label="${esc(dormeL)}"><span class="nv-bola">${SVG_PROX}</span><span class="nv-pt">${esc(dorme)}</span></button>`
      : `<button type="button" role="tab" ${id === 'mais' ? 'data-mais="1"' : `data-aba="${id}"`} aria-selected="${id === abaNoite || (id === 'mais' && maisOn) || (id === 'melhorar' && abaNoite === 'equipe')}"><span class="nv-i">${svgI(id === 'mais' ? 'caderno' : id)}</span><span>${id === 'mais' && maisOn ? TIT_N[abaNoite][0].split(' ')[0] : t}</span></button>`).join('');
    const chipsEq = abaNoite === 'equipe' ? ((abaMelhorar().match(/<div class="nm-seg cel-chips"[\s\S]*?<\/div>/) || [''])[0]) : '';
    abre(`<div class="nt-cel nt-${abaNoite}">
        ${abaNoite === 'bairro' || abaNoite === 'melhorar' || abaNoite === 'equipe' ? chipsEq : `<header class="nt-h"><h2>${abaNoite === 'dia' ? 'Como foi o dia' : TIT_N[abaNoite][0]}</h2></header>`}
        <div class="nt-corpo">${corpo}</div>
        <nav class="nt-barra" role="tablist" aria-label="Noite">${nav}</nav></div>`, '#nada');
    painel.classList.add('nt', 'nt-celp');
    document.body.classList.toggle('cel-mapa-cheio', abaNoite === 'bairro');
    painel.querySelectorAll('.nm-car .nm').forEach(n => { const cv = n.querySelector(':scope > .nm-vit'), f = n.querySelector('.nm-foto'); if (cv && f) f.append(cv); });
    // abas de lista (Equipe, Caderninho, Álbum): os cards viram carrossel, um por vez; nada rola para baixo
    const carros = [];
    const fazCar = (itens, rotulo, onde, chave) => {
      if (!itens.length || !onde) return;
      const w = el('div', 'cel-car cel-car-' + chave); onde.before(w);
      w.append(CEL.embrulha(itens, rotulo));
      carros.push([w, chave]);
    };
    if (abaNoite === 'equipe') {
      const gs = [...painel.querySelectorAll('.pen-g')];
      const its = [];
      gs.forEach((g, gi) => { const tit = g.previousElementSibling && g.previousElementSibling.matches('.cr-tit') ? g.previousElementSibling : null;
        const nome = tit ? (tit.firstChild && tit.firstChild.nodeType === 3 ? tit.firstChild.textContent : tit.textContent).trim() : '';
        [...g.children].forEach(a => { if (a.matches('.vaga')) return; if (nome) a.prepend(el('small', 'cel-kick', nome)); its.push(a); }); });
      if (gs.length) { fazCar(its, 'Equipe', gs[0].previousElementSibling && gs[0].previousElementSibling.matches('.cr-tit') ? gs[0].previousElementSibling : gs[0], 'equipe');
        painel.querySelectorAll('.nt-corpo > .cr-tit, .nt-corpo > .pen-g').forEach(x => x.remove()); }
    } else if (abaNoite === 'caderno') {
      const ul = painel.querySelector('.cad3 ul'); if (ul) fazCar([...ul.children], 'Caderninho', ul, 'caderno'), ul.remove();
    } else if (abaNoite === 'album') {
      const lv = painel.querySelector('.alb-livro'), sab = painel.querySelector('.album > .sab');
      if (lv) { const pgs = [...lv.querySelectorAll(':scope > .alb-pg')]; if (sab) pgs.push(sab);
        // v88: seletor das páginas do álbum em cima (chips), no lugar do "1 de 5" embaixo
        const nomes = pgs.map(g => { const h = g.querySelector('h4'), n = g.querySelector(':scope > header .num'); return (h ? h.textContent.trim() : 'Página') + (n ? ` <small class="num">${n.textContent}</small>` : ''); });
        const ch = el('div', 'nm-seg cel-chips alb-chips'); ch.setAttribute('role', 'tablist');
        ch.innerHTML = nomes.map((t, k) => `<button type="button" role="tab" data-alb="${k}" aria-selected="${k === (carMel._album || 0)}">${t}</button>`).join('');
        fazCar(pgs, 'Álbum', pgs[0], 'album');
        const w = painel.querySelector('.cel-car-album'); if (w) w.before(ch); }
    }
    if (window.VIT) VIT.liga(painel, ehBarraca() ? 'barraca' : 'bodega');
    for (const [w, k] of carros) {
      const ch = k === 'album' ? painel.querySelector('.alb-chips') : null;
      const marca = i => { if (!ch) return; ch.querySelectorAll('[data-alb]').forEach(b => b.setAttribute('aria-selected', +b.dataset.alb === i)); const b = ch.querySelector(`[data-alb="${i}"]`); if (b) { const r = b.getBoundingClientRect(), q = ch.getBoundingClientRect(); ch.scrollBy({ left: r.left - q.left - (q.width - r.width) / 2, behavior: 'smooth' }); } };
      const st = CEL.liga(w, { i: Math.min(carMel['_' + k] || 0, w.querySelectorAll('.car-it').length - 1), muda: i => { carMel['_' + k] = i; marca(i); } });
      if (ch && st) { ch.onclick = ev => { const b = ev.target.closest('[data-alb]'); if (!b) return; ev.stopPropagation(); st.vai(+b.dataset.alb); marca(+b.dataset.alb); }; requestAnimationFrame(() => marca(st.i)); }
    }
    // o chip escolhido sempre à vista (Equipe fica no fim da faixa)
    const chs = painel.querySelector('.cel-chips:not(.alb-chips) [aria-selected=true]');
    if (chs) requestAnimationFrame(() => { const f = chs.parentElement, r = chs.getBoundingClientRect(), q = f.getBoundingClientRect(); f.scrollLeft += r.left - q.left - (q.width - r.width) / 2; });
    // avisos da noite viram um toast que some sozinho (não empurram a tela; nada rola para baixo)
    const chA = S.dia + '|' + avisos.join('|');
    if (avisos.length && noiteCel.vistos !== chA) {
      noiteCel.vistos = chA;
      const t = el('div', 'nt-toast'); t.setAttribute('role', 'status');
      t.innerHTML = avisos.map(r => `<p>${esc(r)}</p>`).join('');
      document.body.append(t); requestAnimationFrame(() => t.classList.add('on'));
      const tira = () => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); };
      t.onclick = tira; setTimeout(tira, 5000);
    }
    // Como foi o dia: "O que te espera amanhã" e "Ver as contas" abrem em janela; os blocos viram barras que abrem
    if (abaNoite === 'dia' && painel.querySelector('.nd2')) diaCel();
    const fo = painel.querySelector('details.fofo');
    if (fo) {
      const sm = fo.querySelector('summary .fo-t small'), n = fofocas().length;
      const bt = el('button', 'cel-amanha'); bt.type = 'button';
      bt.innerHTML = `<span><b>O que te espera amanhã</b><small>${sm ? sm.textContent : ''}</small></span><span class="num">${n}</span><span aria-hidden="true">›</span>`;
      const corpoA = fo.querySelector('.amb-corpo').innerHTML; fo.replaceWith(bt);
      bt.onclick = ev => { ev.stopPropagation(); CEL.janela('O que te espera amanhã', `<div class="amb-corpo">${corpoA}</div>`, { cls: 'cj-amanha' }); };
    }
    const ct = painel.querySelector('details.nd2-contas');
    if (ct) {
      const bt = el('button', 'bt-ter cel-contas', 'Ver as contas'); bt.type = 'button';
      const corpoC = [...ct.children].filter(x => x.tagName !== 'SUMMARY').map(x => x.outerHTML).join(''); ct.replaceWith(bt);
      bt.onclick = ev => { ev.stopPropagation(); CEL.janela('As contas de hoje', `<div class="nd2-contas">${corpoC}</div>`, { cls: 'cj-contas' }); };
    }
    const bl = [...painel.querySelectorAll('.nd2 > .nd2-b:not(.nd2-man)')];
    if (bl.length) {
      const caixa = el('div', 'cb-lista');
      bl[0].before(caixa);
      for (const a of bl) {
        const h = a.querySelector(':scope > h3, :scope h3'), tit = a.dataset.tit || (h ? h.textContent : '');
        const w = el('section', 'cb'); w.innerHTML = `<button type="button" class="cb-h" aria-expanded="false"><span>${esc(tit)}</span><span class="cb-r">${esc(a.dataset.resumo || '')}</span><i aria-hidden="true">▾</i></button><div class="cb-c"></div>`;
        if (h && !a.dataset.tit) h.remove();
        w.querySelector('.cb-c').append(a); caixa.append(w);
      }
      // a barra que tem notícia ruim abre primeiro: a gaveta
      CEL.barras(caixa);
    }
    // Melhorar: carrossel
    const car = painel.querySelector('.nm-car');
    if (car) CEL.liga(car, { i: Math.min(carMel[subMel] || 0, car.querySelectorAll('.car-it').length - 1), muda: k => { carMel[subMel] = k; } });
    painel.onclick = ev => {
      if (ev.target.closest('#bDorme') && noiteCel.fofoDia !== S.dia && fofocas().length) {
        ev.stopPropagation(); noiteCel.fofoDia = S.dia;
        const corpoA = noiteCel.corpoA || '';
        CEL.janela('O que te espera amanhã', `<div class="amb-corpo">${corpoA}</div>`, { cls: 'cj-amanha', pe: `<button type="button" class="prim cj-dorme">${esc($('#bDorme').getAttribute('aria-label'))}</button>`, clique: e2 => { if (e2.target.closest('.cj-dorme')) { CEL.fechaJanela(); $('#bDorme').click(); } } });
        return;
      }
      if (ev.target.closest('[data-mais]')) {
        CEL.janela('Mais', `<div class="cel-mais">${[['caderno', 'Caderninho'], ['album', 'Álbum']].map(([id, t]) => { const [st] = statusAba(id); return `<button type="button" data-aba-m="${id}"><span class="nv-i">${svgI(id)}</span><span><b>${t}</b><small>${esc(st)}</small></span></button>`; }).join('')}<button type="button" data-olha="1"><span class="nv-i">${svgI('bairro')}</span><span><b>Olhar a loja</b><small>ver a loja fechada, à noite</small></span></button></div>`,
          { clique: e2 => { const b = e2.target.closest('[data-aba-m],[data-olha]'); if (!b) return; CEL.fechaJanela(); if (b.dataset.olha) return olhaLoja(); abaNoite = b.dataset.abaM; desenhaNoite(); hud(); } });
        return;
      }
      if (ev.target.closest('.cb-h, .cel-amanha, .cel-contas, .car-nav')) return;   // barras, janelas e setas cuidam de si
      if (ev.target.closest('[data-sub]')) carMel[ev.target.closest('[data-sub]').dataset.sub] = 0;
      cliqueNoite(ev);
    };
    painel.onkeydown = teclaNoite;
    setTimeout(pedeForm, 1600);
    // tutorial na hora: a primeira noite
    if (abaNoite === 'dia') ensina('noite', () => painel.querySelector('.nt-barra [data-aba=melhorar]'), 'A noite', 'Aqui você vê como foi o dia. Em Melhorar, você compra coisas pra loja.');
    else if (abaNoite === 'melhorar') ensina('amanha', () => $('#bDorme'), 'Pronto pra amanhã?', 'Quando terminar de olhar, toque aqui para ir pro dia seguinte.');
  }
  function olhaLoja() {
    (painel.hidden = true, document.body.classList.remove('cel-mapa-cheio')); olhando = true;
    const v = el('button', 'volta-n', 'Voltar para a noite'); v.type = 'button'; $('#palco').append(v); v.focus();
    v.onclick = () => { v.remove(); olhando = false; painel.hidden = false; };
  }


  // ===== "Enquanto isso…": a folha de cordel entre dois dias jogados =====
  function avancaData(n) { S.data = (S.data || 0) + n; S.proxPasso = null; }
  const NOTICIAS = [
    () => { const d = S.caderno.filter(x => !x.pago && x.valor >= 4); if (!d.length) return null; const x = pick(d), v = Math.ceil(x.valor / 2); x.valor -= v; S.caixa += v; return [`${x.nome} apareceu de surpresa e pagou ${v} do caderninho. Disse que o resto vem "na próxima feira".`, `+${v}`]; },
    () => { const d = S.caderno.filter(x => !x.pago && x.valor >= 4); if (!d.length) return null; const x = pick(d); return [`${x.nome} sumiu pro interior visitar a tia. O fiado de ${x.valor} ficou no caderno, esperando.`, '']; },
    () => { mudaFama(1); return ['Lucicleide casou! A festa foi no salão paroquial e o bairro inteiro comentou do bolo de rolo.', '+1 de fama']; },
    () => ['Caramelo arrumou uma namorada na pracinha. Agora são dois dormindo na calçada.', ''],
    () => ['Seu Biu inventou de vender cuscuz no bar. Diz que não é concorrência, é "complemento".', ''],
    () => { mudaFama(1); return ['Teve jogo do Botafogo na TV e a rua encheu. Vendeu refrigerante que só.', '+1 de fama']; },
    () => ['Zefa contou pra meio mundo que a loja tá "chique". Ninguém sabe de onde ela tirou isso.', ''],
    () => ['Os Parceiros puseram um som na calçada. Dona Socorro reclamou com a prefeitura duas vezes.', ''],
    () => ['Mainha reorganizou o depósito por cor. Painho ainda não achou o fermento.', '']
  ];
  const NOT_MES = { 5: 'As fogueiras de São João já estão armadas na rua. O cheiro de milho assado chega até o balcão.', 1: 'Prévia de carnaval: a orquestra de frevo passou bem na frente da loja.', 11: 'Pisca-pisca de Natal na fachada. Painho jura que é o mais bonito da rua.', 3: 'O inverno chegou: chuva toda tarde e guarda-chuva esquecido no balcão.', 6: 'Julho de férias: a orla de Tambaú lotou de turista.' };
  const DECISOES = [
    { txt: 'Seu Damião tem um lote encalhado pela metade do preço.', mk() { const ids = naLoja().filter(id => S.estoque[id] < dep() - 10); if (!ids.length) return null; const id = pick(ids), q = 10, c = Math.ceil(custo(id) * q / 2); return { sub: `10 de ${PROD[id].nome.toLowerCase()} por ${c} contos.`, ops: [[`Comprar · ${c}`, () => { S.caixa -= c; S.estoque[id] += q; return `Depósito cheio de ${PROD[id].nome.toLowerCase()}.`; }], ['Deixa pra lá', () => 'Seu Damião foi oferecer na Socorro.']] }; } },
    { txt: 'O sobrinho da Zefa se ofereceu para repintar a fachada.', mk() { return { sub: 'Cobra 25 contos e dois refrigerantes por dia de serviço.', ops: [['Topar · 25', () => { S.caixa -= 25; mudaFama(3); return 'Ficou caprichado. +3 de fama.'; }], ['Hoje não', () => 'Ele disse que fica pra próxima.']] }; } },
    { txt: 'A rádio do bairro quer anunciar a loja no programa da manhã.', mk() { return { sub: '30 contos: no próximo dia jogado vem mais gente.', ops: [['Anunciar · 30', () => { S.caixa -= 30; S.amanha.radio = true; return '"Passa lá que é arretado!", disse o locutor.'; }], ['Não precisa', () => 'O locutor anunciou Os Parceiros no lugar. Paciência.']] }; } },
    { txt: 'Painho quer emprestar 40 contos pro compadre Tonho.', mk() { return { sub: 'Tonho jura que devolve com juros "assim que a safra sair".', ops: [['Emprestar · 40', () => { S.caixa -= 40; S.emprestimo = { v: 60, chance: 0.7 }; return 'Tonho saiu agradecendo e prometendo.'; }], ['Dizer não', () => { mudaFama(-1); return 'Painho ficou meio emburrado. −1 de fama.'; }]] }; } },
    { txt: 'Dona Socorro propõe uma promoção juntas contra Os Parceiros.', mk() { return { sub: 'Cada uma entra com 20 contos em panfleto.', ops: [['Topar · 20', () => { S.caixa -= 20; mudaFama(2); S.amanha.festa = true; return 'Panfleto na rua toda. Movimento maior no próximo dia.'; }], ['Ficar na minha', () => 'Socorro fez sozinha e ficou com o mérito.']] }; } }
  ];
  function enquantoIsso(PR) {
    fase = 'conta';
    const n = PR.passo - 1, de = S.data + 1, ate = S.data + PR.passo, so = lucroSozinha() * n;
    S.caixa += so;
    const nots = [];
    if (S.emprestimo) { const e = S.emprestimo; S.emprestimo = null; if (Math.random() < e.chance) { S.caixa += e.v; nots.push(['Compadre Tonho apareceu com a safra vendida e devolveu o empréstimo com juros.', `+${e.v}`]); } else nots.push(['Compadre Tonho mandou dizer que a safra atrasou. O empréstimo fica pra depois (ou pra nunca).', '']); }
    const mes = dataDe(ate).getMonth(); if (NOT_MES[mes] && Math.random() < 0.8) nots.push([NOT_MES[mes], '']);
    for (const f of NOTICIAS.slice().sort(() => Math.random() - 0.5)) { if (nots.length >= 3) break; const r = f(); if (r) nots.push(r); }
    let dec = null; for (const d of DECISOES.slice().sort(() => Math.random() - 0.5)) { const x = d.mk(); if (x) { dec = { ...x, txt: d.txt }; break; } }
    const al = PR.aluguel;
    const desenha = (resp) => {
      const fica = S.caixa - al;
      abre(`<div class="eiq"><div class="eiq-folha">
          <p class="eiq-k">Enquanto isso…</p>
          <h2>De ${fmtData(de)} a ${fmtData(ate)}</h2>
          <p class="eiq-sub">${n} ${n === 1 ? 'dia' : 'dias'} com ${eraDe(S.acum || 0).id === 'bodega' ? 'Mainha' : 'a equipe'} tomando conta da loja.</p>
          <ul class="eiq-not">${nots.map(([t, ef]) => `<li><span>${esc(t)}</span>${ef ? `<b class="num">${esc(ef)}</b>` : ''}</li>`).join('')}</ul>
          ${dec ? `<div class="eiq-dec"><b>${esc(dec.txt)}</b><small>${esc(dec.sub)}</small>${resp ? `<p class="eiq-resp">${esc(resp)}</p>` : `<div class="eiq-ops">${dec.ops.map(([t], i) => `<button type="button" data-eiq="${i}">${esc(t)}</button>`).join('')}</div>`}</div>` : ''}
        </div>
        <aside class="eiq-conta">
          <ul><li><span>A loja vendeu sozinha</span><b class="num pos">+${so}</b></li>
            <li><span>Aluguel e luz${PR.semanas ? ` · ${PR.semanas} ${PR.semanas === 1 ? 'semana' : 'semanas'}` : ''}</span><b class="num ${al ? 'neg' : ''}">${al ? '−' + al : '0'}</b></li>
            <li class="tot"><span>Fica no banco</span><b class="num ${fica < 0 ? 'neg' : ''}">${Math.round(fica)}</b></li></ul>
          <button type="button" class="prim" id="bEiq" ${dec && !resp ? 'disabled' : ''}>${fica < 0 ? 'Fazer as contas…' : `Abrir a loja · ${fmtData(ate)}`}</button>
          ${dec && !resp ? '<small>Decida primeiro o que fazer.</small>' : ''}
        </aside></div>`);
      painel.onclick = ev => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.eiq != null && dec) { SOM.fx('clique'); desenha(dec.ops[+b.dataset.eiq][1]()); hud(); return; }
        if (b.id === 'bEiq') {
          painel.onclick = null;
          if (S.caixa < al) { S.data = ate; S.faltaConta = al - S.caixa; return falencia(); }
          S.caixa -= al; avancaData(PR.passo); S.dia++; preparo();
        }
      };
    };
    desenha(null); hud();
  }
  // 6) fim da semana: conta ou falência
  function conta() {
    fase = 'conta';
    if (S.caixa >= CONTA) {
      S.caixa -= CONTA;
      abre(`<div class="semana"><div class="sem-txt"><h2>Conta paga!</h2><p>Aluguel e luz: ${CONTA} contos. Sobrou ${Math.round(S.caixa)} no caixa. Mais uma semana de ${ehBarraca() ? 'barraca' : 'bodega'} aberta.</p>
        <p class="sem-dica">Este é o cartão da sua semana. Baixe a imagem para guardar ou mandar pra alguém.</p>
        <div class="acoes"><button type="button" id="bBaixa">Baixar o cartão</button><button type="button" class="prim" id="bSeg">Começar a semana</button></div></div>
        <canvas id="cartao" width="540" height="800" aria-label="Cartão da semana"></canvas></div>`);
      desenhaCartao($('#cartao'));
      painel.onclick = ev => {
        if (ev.target.id === 'bBaixa') { const a = document.createElement('a'); a.download = `semana-${Math.ceil(S.dia / 7)}-${nomeLoja().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`; a.href = $('#cartao').toDataURL(); a.click(); }
        if (ev.target.id === 'bSeg') { painel.onclick = null; avancaData(1); S.dia++; preparo(); }
      };
    } else falencia();
    hud();
  }
  function falencia() {
    apaga(); SOM.fase('faliu');
    S.falencias = (S.falencias || 0) + 1; META.vida.falencias++; const ensinou = aprendeMainha();
    const opcoes = HERANCAS.filter(h => !HER.includes(h.id)).sort(() => Math.random() - 0.5).slice(0, 3);
    abre(`<div class="cordel"><div class="capa"><h3>A peleja de ${esc(JOG.nome)} com a conta da semana</h3><img id="xilo" class="xilo-img" src="folheto/faliu.png" alt="Xilogravura: o dono da bodega sentado na calçada, rindo de nervoso, com o gato e o cachorro consolando"><small>Folheto nº ${S.falencias} · preço: um conto</small></div>
      <div><h2>Vixe, faliu!</h2><blockquote class="verso">${VERSOS.faliu.join('<br>')}</blockquote>
      ${ensinou.map(x => `<p class="mainha-n"><b>Mainha ensinou:</b> “${esc(x.dito)}” <small>${esc(x.efeito)} Vale para sempre.</small></p>`).join('')}
      <p>Faltaram ${Math.round(S.faltaConta != null ? S.faltaConta : CONTA - S.caixa)} contos para o aluguel. Escolha uma herança para a próxima tentativa:</p>
      <ul class="mel">${opcoes.map(h => `<li><span><b>${h.nome}</b><small>${h.txt}</small></span><button type="button" data-her="${h.id}">Levar</button></li>`).join('')}</ul>
      ${FORM_URL ? '<p class="fal-form"><button type="button" class="bt-ter" data-form="1">Conta pra gente o que aconteceu (1 minuto)</button></p>' : ''}</div></div>`);
    painel.addEventListener('click', ev => { if (ev.target.closest('[data-form]')) abreForm('faliu'); });
    const levaHer = id => { HER.push(id); painel.onclick = null; CEL.fechaJanela(); telaInicio(); };
    painel.onclick = ev => { const b = ev.target.closest('button'); if (b && b.dataset.her) levaHer(b.dataset.her); };
    if (CEL.on()) {   // celular: o folheto da falência na tela; as heranças abrem numa janela, pelo rodapé
      const ul = painel.querySelector('ul.mel'), pf = ul && ul.previousElementSibling;
      const corpoH = (pf ? pf.outerHTML : '') + (ul ? ul.outerHTML : '');
      if (ul) ul.remove(); if (pf) pf.remove();
      const pe = el('footer', 'cel-pe'); pe.innerHTML = '<button type="button" class="prim cel-acao" data-escolhe="1">Escolher a herança</button>';
      painel.querySelector('.cordel').append(pe);
      const abreH = () => CEL.janela('Escolha uma herança', `<div class="cel-her">${corpoH}</div>`, { clique: e2 => { const b = e2.target.closest('[data-her]'); if (b) levaHer(b.dataset.her); } });
      painel.onclick = ev => { if (ev.target.closest('[data-escolhe]')) abreH(); };
    }
  }
  async function desenhaCartao(cv2) {
    try { await Promise.all([document.fonts.load('40px "Alfa Slab One"'), document.fonts.load('700 18px Figtree'), document.fonts.load('400 18px Figtree')]); } catch (e) { /* segue com a fonte que tiver */ }
    const g = cv2.getContext('2d'), Wd = cv2.width, Hd = cv2.height, tinta = '#1d1a17', papel = '#efe3c8';
    const sem = S.hist.slice(-7), num = Math.ceil(S.dia / 7);
    const rec = sem.reduce((a, h) => a + h.receita, 0), luc = sem.reduce((a, h) => a + h.lucro, 0), at = sem.reduce((a, h) => a + (h.atend || 0), 0);
    const melhor = sem.slice().sort((a, b) => b.receita - a.receita)[0], vend = {};
    for (const h of sem) for (const [k, n] of Object.entries(h.vendas || {})) vend[k] = (vend[k] || 0) + n;
    const top = Object.keys(vend).sort((a, b) => vend[b] - vend[a])[0];
    g.fillStyle = papel; g.fillRect(0, 0, Wd, Hd);
    g.strokeStyle = tinta; g.lineWidth = 6; g.strokeRect(14, 14, Wd - 28, Hd - 28); g.lineWidth = 2; g.strokeRect(24, 24, Wd - 48, Hd - 48);
    g.fillStyle = tinta; g.textAlign = 'center';
    g.font = '400 15px Figtree, sans-serif'; g.fillText('FOLHETO DA SEMANA Nº ' + num + ' · PREÇO: UM CONTO', Wd / 2, 56);
    g.font = '400 34px "Alfa Slab One", serif'; g.fillText(nomeLoja().length > 22 ? nomeLoja().slice(0, 22) + '…' : nomeLoja(), Wd / 2, 98);
    g.font = '700 17px Figtree, sans-serif'; g.fillText(`de ${JOG.nome || 'Cris'} · semana ${num} · ${ehBarraca() ? 'orla de Cabo Branco' : 'Tambaú'}`, Wd / 2, 126);
    let tmp = new Image(); tmp.src = 'folheto/semana.png';
    try { await tmp.decode(); } catch (e) { tmp = document.createElement('canvas'); xilo(tmp); }
    const esc2 = Math.min((Wd - 100) / tmp.width, 260 / tmp.height), iw = tmp.width * esc2, ih = tmp.height * esc2;
    g.drawImage(tmp, (Wd - iw) / 2, 146, iw, ih);
    let y = 146 + ih + 34;
    const linha = (k, v) => { g.textAlign = 'left'; g.font = '400 18px Figtree, sans-serif'; g.fillText(k, 60, y); g.textAlign = 'right'; g.font = '700 20px Figtree, sans-serif'; g.fillText(v, Wd - 60, y); g.fillRect(60, y + 10, Wd - 120, 1); y += 38; };
    linha('Vendeu na semana', rec + ' contos'); linha('Lucro', luc + ' contos'); linha('Fregueses atendidos', String(at));
    if (melhor) linha('Melhor dia', `${DIAS[melhor.ds]} (${melhor.receita})`);
    if (top) linha('Mais vendido', `${PROD[top].nome} (${vend[top]})`);
    linha('Álbum de fregueses', Object.keys(META.album).length + ' de 14');
    g.textAlign = 'center'; g.font = 'italic 400 17px Figtree, sans-serif';
    const verso = luc >= 150 ? ['Semana boa, caixa cheio,', 'o bairro inteiro passou;'] : luc >= 0 ? ['Pagou a conta no domingo,', 'e a bodega não fechou;'] : ['Apertou, mas não quebrou,', 'que o povo ainda voltou;'];
    g.fillText(verso[0], Wd / 2, y + 12); g.fillText(verso[1], Wd / 2, y + 36);
    g.font = '400 22px "Alfa Slab One", serif'; g.fillText("Vixe, Faliu!", Wd / 2, Hd - 40);
  }
  function xilo(c) {
    const r = VF.render(mundo('base'), A, 'meio', 'pixel', true);
    c.width = r.W; c.height = r.H;
    const d = new Uint8ClampedArray(r.data.length), bay = [0, 2, 3, 1];
    for (let i = 0; i < r.W * r.H; i++) {
      const x = i % r.W, y = (i / r.W) | 0, a = r.data[i * 4 + 3];
      const lum = (r.data[i * 4] * 0.3 + r.data[i * 4 + 1] * 0.59 + r.data[i * 4 + 2] * 0.11) / 255;
      const tinta = a ? lum < 0.35 + bay[(x & 1) + 2 * (y & 1)] * 0.09 : false;
      const [R, G, Bc] = tinta ? [29, 26, 23] : [239, 227, 200];
      d.set([R, G, Bc, 255], i * 4);
    }
    c.getContext('2d').putImageData(new ImageData(d, r.W, r.H), 0, 0);
  }



  // ===== clique na cena: prateleira abre o produto =====
  function prateleiraEm(ev) {
    if (!S || fase !== 'expediente' || vista !== 'dentro') return null;
    const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * cv.width, y = (ev.clientY - r.top) / r.height * cv.height;
    let melhor = null, dmin = 18 * ESC();
    for (const id of naLoja()) {
      const [sx, sy] = pontoPrat(id), d = Math.hypot(sx - x, sy - y);
      if (d < dmin) { dmin = d; melhor = id; }
    }
    return melhor;
  }
  function clicaPrateleira(id) {
    if (!id) return;
    if (!J.tarefa && S.prat[id] < PRAT && S.estoque[id] > 0) { repor(id); aberto = null; }
    else aberto = aberto === id ? null : id;
    ultimaFaixa = ''; desenhaFaixa();
  }
  cv.addEventListener('click', ev => clicaPrateleira(prateleiraEm(ev)));
  cv.addEventListener('mousemove', ev => { const id = prateleiraEm(ev); realce = id; cv.style.cursor = id ? 'pointer' : ''; });
  cv.addEventListener('mouseleave', () => { realce = null; cv.style.cursor = ''; });
  faixa.addEventListener('mouseover', ev => { const b = ev.target.closest('.prod'); realce = b ? b.dataset.id : null; });
  faixa.addEventListener('mouseleave', () => { realce = null; });
  addEventListener('keydown', e => { if (e.key === ' ' && fase === 'expediente' && e.target === document.body) { e.preventDefault(); pausado = !pausado; hud(); } });

  // ===== C. tutorial com Painho: aparece no primeiro dia, dá pra pular e rever pelo menu =====
  let tutEl = null, tutPausa = false;
  function passosTut() {
    const loja = ehBarraca() ? 'a barraca' : 'a bodega';
    if (CEL.on()) return [   // celular: o que existe na tela de toque; a folha de baixo troca para mostrar cada parte
      [null, `Bom dia, ${filhoA()}!`, `Primeiro dia ${loja === 'a barraca' ? 'na barraca' : 'na bodega'}. Quer que eu te mostre o básico? É um minutinho, e o relógio fica parado enquanto isso.`],
      ['#palco', 'Essa é a loja', 'O povo chega pela rua, pega o que quer na prateleira e vai pro caixa. Arraste para mover, gire com dois dedos e faça pinça para o zoom.'],
      ['#caixa', 'O caixa', 'Com freguês no caixa, a folha de baixo mostra o TOTAL, quanto ele PAGOU e o TROCO. Toque nas moedas e notas até dar o troco e depois em Entregar. Acerte 3 trocos seguidos e o freguês deixa gorjeta.'],
      ['.base', 'As prateleiras', 'Sem freguês no caixa, a folha mostra as prateleiras. Acabou alguma coisa? Toque no produto e você vai no depósito buscar.'],
      ['#metas', 'Encomendas do dia', 'Três metas pequenas por dia. Cumpriu, ganha um dinheirinho a mais na gaveta.'],
      ['#bVelC', 'O relógio', 'O dia vai das 6h às 20h. Toque aqui para acelerar ou pausar. De noite a gente vê como foi o dia e melhora a loja.'],
      [null, 'Pronto!', `O resto tu aprende vendendo. Qualquer coisa, o tutorial fica no menu ☰. Bom trabalho, ${filhoA()}!`]
    ];
    return [
      [null, `Bom dia, ${filhoA()}!`, `Primeiro dia ${loja === 'a barraca' ? 'na barraca' : 'na bodega'}. Quer que eu te mostre o básico? É um minutinho, e o relógio fica parado enquanto isso.`],
      ['#palco', 'Essa é a loja', 'O povo chega pela rua, pega o que quer na prateleira e vai pro caixa. Arraste para girar a câmera; a rodinha do mouse dá zoom.'],
      ['#caixa', 'O caixa', 'Quando alguém chega, o visor mostra o TOTAL e quanto o freguês PAGOU. Clique nas moedas e notas da gaveta até dar o troco, e depois em Entregar. Acerte 3 trocos seguidos e o freguês deixa gorjeta.'],
      ['#faixa', 'As prateleiras', 'A barrinha mostra quanto tem de cada coisa. Esvaziou? Clique no produto e você vai no depósito buscar. Só não deixe o caixa sozinho muito tempo.'],
      ['#metas', 'Encomendas do dia', 'Três metas pequenas por dia. Cumpriu, ganha um dinheirinho a mais na gaveta.'],
      ['#agora', 'Na dúvida, olhe aqui', 'O selo Agora diz o que é mais importante naquele momento. Uma coisa de cada vez.'],
      ['.g-tempo-bt', 'O relógio', 'O dia vai das 6h às 20h. Aqui você pausa e acelera. De noite a gente vê como foi o dia e melhora a loja.'],
      [null, 'Pronto!', `O resto tu aprende vendendo. Qualquer coisa, o tutorial fica no menu ☰. Bom trabalho, ${filhoA()}!`]
    ];
  }
  function tutorial(forca) {
    if (fase !== 'expediente' || tutEl) return;
    if (!forca && (META.tutVisto || S.dia > 1)) return;
    if (evento || moEntrando || decidindo || $('#inaug')) { setTimeout(() => tutorial(forca), 800); return; }
    tutPausa = pausado; pausado = true; hud();
    tutEl = el('div'); tutEl.id = 'tut'; tutEl.setAttribute('role', 'dialog'); tutEl.setAttribute('aria-label', 'Tutorial'); document.body.append(tutEl);
    let i = 0; const P = passosTut();
    const mostra = () => {
      const [sel0, tit, txt] = P[i];
      if (CEL.on() && sel0) { const quer = sel0 === '#caixa' ? 'caixa' : sel0 === '.base' || sel0 === '#metas' ? 'prat' : null; if (quer && celAba !== quer) { celAba = quer; celFolha(); } }
      const sel = sel0, alvo = sel && $(sel), r = alvo && !alvo.hidden && alvo.getBoundingClientRect();
      const tem = r && r.width > 0;
      const ult = i === P.length - 1, prim = i === 0;
      tutEl.innerHTML = `<div class="tut-luz${tem ? '' : ' sem'}" style="${tem ? `left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px` : ''}"></div>
        <div class="tut-card${tem ? '' : ' meio'}"><img src="${rostoDev(PAIS.painho)}" alt=""><div class="tut-tx"><small>Painho${prim || ult ? '' : ` · ${i} de ${P.length - 2}`}</small><h3>${esc(tit)}</h3><p>${esc(txt)}</p>
          <div class="tut-bt">${prim ? '<button type="button" class="bt-ter" data-tut="pula">Já sei, pode pular</button><button type="button" class="prim" data-tut="vai">Me mostra, Painho</button>'
            : ult ? '<button type="button" class="prim" data-tut="fim">Abrir a loja</button>'
            : '<button type="button" class="bt-ter" data-tut="pula">Pular tutorial</button><button type="button" class="prim" data-tut="vai">Próximo ›</button>'}</div></div></div>`;
      const c = tutEl.querySelector('.tut-card');
      if (tem) {   // o cartão fica ao lado do que está iluminado, sem cobrir
        const cw = c.offsetWidth, ch = c.offsetHeight, m = 16;
        let x = r.right + m + 8, y = r.top;
        if (x + cw > innerWidth - m) x = r.left - cw - m - 8;
        if (x < m) { x = clamp(r.left + r.width / 2 - cw / 2, m, innerWidth - cw - m); y = r.bottom + m + 8; if (y + ch > innerHeight - m) y = r.top - ch - m - 8; }
        if (r.width > innerWidth * 0.5 && r.height > innerHeight * 0.5) { x = r.left + r.width / 2 - cw / 2; y = r.bottom - ch - 24; }
        c.style.left = clamp(x, m, innerWidth - cw - m) + 'px'; c.style.top = clamp(y, m, innerHeight - ch - m) + 'px';
        if (CEL.on()) { c.style.left = m + 'px'; c.style.top = (r.top + r.height / 2 > innerHeight / 2 ? 52 + 12 : innerHeight - c.offsetHeight - m) + 'px'; }
      }
      tutEl.querySelector('.prim').focus({ preventScroll: true });
    };
    const fim = () => { META.tutVisto = true; gravaMeta(); tutEl.remove(); tutEl = null; pausado = tutPausa; hud(); };
    tutEl.onclick = ev => {
      const b = ev.target.closest('[data-tut]'); if (!b) return; SOM.fx('clique');
      if (b.dataset.tut === 'pula') { if (i === 0) recado('Painho', 'Tá certo. Se precisar, o tutorial fica no menu ☰.'); return fim(); }
      if (b.dataset.tut === 'fim') return fim();
      i++; mostra();
    };
    tutEl.onkeydown = ev => { if (ev.key === 'Escape') fim(); };
    mostra();
  }
  // ===== selo "Agora": a coisa mais importante do momento, uma só =====
  let agoraTxt = '';
  function agora() {
    let a = $('#agora');
    if (fase !== 'expediente' || !S || OPC.dicas === false && S.dia > 3) { if (a) a.hidden = true; return; }
    if (!a) { a = el('div', null); a.id = 'agora'; a.setAttribute('role', 'status'); $('#palco').append(a); }
    let t, tom = '';
    const vazia = naLoja().find(id => !S.prat[id] && S.estoque[id]), acabou = naLoja().find(id => !S.prat[id] && !S.estoque[id]);
    if (decidindo) { t = 'Decidir o pedido de ' + (decidindo.e && decidindo.e.nome ? decidindo.e.nome.split(' ')[0] : 'quem chegou'); tom = 'quente'; }
    else if (caixaDe && J.local === 'caixa') { t = caixaDe.etapa === 'paga' ? 'Dar o troco certo' : 'Atender o caixa'; tom = 'quente'; }
    else if (caixaDe || fila.length && J.local !== 'caixa' && !J.tarefa) { t = 'Voltar ao caixa: tem gente esperando'; tom = 'quente'; }
    else if (J.tarefa) t = J.tarefa.suj ? 'Varrendo o chão...' : J.tarefa.id && PROD[J.tarefa.id] ? 'Repondo ' + PROD[J.tarefa.id].nome.toLowerCase() + '...' : 'Cuidando da loja...';
    else if (vazia) t = 'Repor ' + PROD[vazia].nome.toLowerCase() + ' na prateleira';
    else if (acabou) t = 'Acabou ' + PROD[acabou].nome.toLowerCase() + ': amanhã compre no atacado';
    else t = 'Tudo em ordem. Fique de olho na rua';
    a.hidden = false; a.className = tom;
    if (t !== agoraTxt) { agoraTxt = t; a.innerHTML = `<small>Agora</small><b>${esc(t)}</b>`; a.classList.add('muda'); }
  }
  // ===== laço =====
  let antes = performance.now(), relogio = 0;
  function laco(t) {
    requestAnimationFrame(laco);   // agenda primeiro: se algo falhar no meio, o próximo quadro ainda vem
    const dt = Math.min(0.1, (t - antes) / 1000); antes = t;
    tick(dt); if (!atualizaMapa()) desenha(); posiciona(); SOM.fase(fase);
    relogio += dt;
    // um erro numa peça da interface nunca pode parar o desenho da cena (Gustavo 11/12: varrer no celular congelava a tela)
    if (relogio > 0.3) { relogio = 0; try { desenhaFaixa(); if (fase === 'expediente') { hud(); confereMetas(false); } agora(); } catch (e) { console.error(e); } }
  }
  // ===== modo teste: digite "teste" no teclado (ou use window.VFT no console) =====
  const VFT = {
    dia(n) { if (!S) return; clientes.concat(passantes).forEach(limpa); clientes = []; passantes = []; fila = []; fechaCaixa(); S.dia = n; preparo(); },
    raro(id) { if (S && fase === 'expediente') chega({ t: S.min, raro: id || pick(RAROS.filter(r => !temFig(r.id)).concat(RAROS)).id }); },
    fecha() { if (S && fase === 'expediente') S.min = 20 * 60 - 1; },
    hora(h) { if (S && fase === 'expediente') S.min = h * 60; },
    vel(n) { vel = n; hud(); },
    grana(v) { if (S) { S.caixa += v; hud(); } },
    era(id) { if (S) { S.acum = Math.max(S.acum || 0, (ERAS.find(e => e.id === id) || ERAS[0]).de); hud(); if (fase === 'noite') desenhaNoite(); } },
    get equipe() { return equipe; },
    inval() { invalidar(); },
    album(cheio) { META.album = {}; if (cheio) for (const a of ALBUM) for (const f of a.figs) META.album[f[0]] = { dia: 0, quando: Date.now() }; gravaMeta(); },
    zera() { META = { album: {}, sab: [], vida: { dias: 0, atend: 0, trocos: 0, falencias: 0, raros: 0 } }; gravaMeta(); },
    folhetos(ids) { if (S) { if (ids) S.folhetos = ids; else S.folhetos = sorteiaFolhetos(); telaCartas(); } },
    sorteia() { return sorteiaFolhetos(); },
    momento(id) { if (S && fase === 'expediente') { if (moAtivo) moSai(moAtivo, null); if (id === 'chuva') { S.hoje.chove = false; if (!(S.promos || []).length) S.promos = naLoja().slice(0, 2); } if (id === 'cobrar' && !S.caderno.some(x => !x.pago && x.valor >= 3)) S.caderno.push({ nome: 'Seu Biu', valor: 14, conf: 0.6, dias: 0 }); if (id === 'encomenda') { S.encZ = null; if (S.min > 10.5 * 60) S.min = 8 * 60; } S.mom = [{ id, t: S.min, feito: false }]; S.momN = 3; } },
    get mo() { return moAtivo ? { id: moAtivo.id, chegou: !!moAtivo.chegou, dec: !!moAtivo.dec } : null; },
    cl() { return clientes; }, get J() { return J; },
    dbg() { return { J: [J.x.toFixed(1), J.y.toFixed(1), J.local, J.dir], at: S.st.atendidos, fila: fila.map(c => [c.x.toFixed(1), c.y.toFixed(1), c.estado]), cl: clientes.map(c => [c.x.toFixed(1), c.y.toFixed(1), c.estado]) }; },
    get S() { return S; }, get META() { return META; }, get fase() { return fase; },
    conta() { if (S) conta(); }, falencia() { if (S) { S.faltaConta = 30; falencia(); } }, eiq(n) { if (S) enquantoIsso({ passo: n || 3, aluguel: 120, semanas: 1 }); }, aba(a, sub) { if (S && fase === 'noite') { abaNoite = a; if (sub) subMel = sub; desenhaNoite(); } }, fiado() { if (S) S.caderno.push({ nome: 'Seu Biu', valor: 12, conf: .5, dias: 2, spec: FIXOS.biu.spec }, { nome: 'Dona Socorro', valor: 7, conf: .8, dias: 1, spec: FIXOS.socorro.spec }); }
  };
  window.VFT = VFT;
  let digitado = '';
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,[contenteditable]')) return;
    digitado = (digitado + (e.key.length === 1 ? e.key.toLowerCase() : '')).slice(-5);
    if (digitado !== 'teste') return;
    digitado = ''; const v = $('#vft'); if (v) return v.remove();
    const d = el('div'); d.id = 'vft';
    d.innerHTML = `<b>Modo teste</b><small>digite "teste" de novo para fechar</small>
      <button type="button" data-t="dia3">Ir para o dia 3</button><button type="button" data-t="dia8">Ir para o dia 8</button>
      <button type="button" data-t="raro">Chamar freguês raro</button><button type="button" data-t="fecha">Fechar o dia agora</button>
      <button type="button" data-t="vel">Velocidade 8x</button><button type="button" data-t="grana">+500 contos</button><button type="button" data-t="merc">Virar Mercadinho</button><button type="button" data-t="emp">Virar Empório</button>
      <span class="vft-k">Momentos</span><button type="button" data-t="m:cobrar">Cobrar o fiado</button><button type="button" data-t="m:pechincha">Pechincha</button><button type="button" data-t="m:chuva">Chuva de repente</button><button type="button" data-t="m:encomenda">Encomenda da Zefa</button>
      <button type="button" data-t="cheio">Encher o álbum</button><button type="button" data-t="zera">Zerar álbum e Mainha</button>`;
    d.onclick = ev => { const b = ev.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
      if (t.startsWith('m:')) VFT.momento(t.slice(2)); else if (t === 'dia3') VFT.dia(3); else if (t === 'dia8') VFT.dia(8); else if (t === 'raro') VFT.raro(); else if (t === 'fecha') VFT.fecha();
      else if (t === 'vel') VFT.vel(vel === 8 ? 1 : 8); else if (t === 'grana') VFT.grana(500); else if (t === 'merc') VFT.era('mercadinho'); else if (t === 'emp') VFT.era('emporio'); else if (t === 'cheio') VFT.album(true); else if (t === 'zera') VFT.zera();
      if (fase === 'noite') desenhaNoite(); };
    document.body.append(d);
  });

  setTimeout(() => {
    usaNegocio('bodega'); preparaCanvas();
    $('#carregando').hidden = true;
    telaMenu();
    requestAnimationFrame(laco);
  }, 30);
}
