// Vixe, Faliu! · catálogo do mercadinho: produtos, máquinas e vagas na loja
// cat: seco (estante e gôndola), frio (geladeira), padaria (cesto), gelado (freezer), lanche (bancada, uma máquina por produto)
// dem: procura base; hora: quando sai mais; sol/chuva: quanto o tempo mexe; perece: o que sobra de noite vai fora
const CAT = (() => {
  const PROD = {
    pao:      { nome: 'Pão francês', un: 'saco com 5', custo: 3, justo: 5, cat: 'padaria', forma: 'pao', cor: ['#d79a4a', '#b8742f'], dem: 2, hora: 'pao', perece: true },
    bolo:     { nome: 'Bolo de milho', un: 'pedaço grande', custo: 4, justo: 7, cat: 'padaria', forma: 'bolo', cor: ['#f2c230', '#c98a4a'], dem: 0.8, hora: 'tarde', perece: true },
    rosca:    { nome: 'Rosca doce', un: 'pacote', custo: 3, justo: 5, cat: 'padaria', forma: 'rosca', cor: ['#e0a458', '#f4f4f0'], dem: 0.7, hora: 'manha', perece: true },
    cafe:     { nome: 'Café', un: '250 g', custo: 10, justo: 12, cat: 'seco', forma: 'pacote', cor: ['#c8322b', '#f2c230'], dem: 1.4, hora: 'manha', chuva: 1.5 },
    flocao:   { nome: 'Flocão de milho', un: '500 g', custo: 3, justo: 4, cat: 'seco', forma: 'pacote', cor: ['#f2c230', '#2a5aa6'], dem: 1.1, hora: 'manhaFim' },
    ovo:      { nome: 'Ovos', un: 'meia dúzia', custo: 5, justo: 7, cat: 'seco', forma: 'ovos', cor: ['#f6eedc', '#a86a3c'], dem: 1.1, hora: 'flat' },
    arroz:    { nome: 'Arroz', un: '1 kg', custo: 5, justo: 7, cat: 'seco', forma: 'pacote', cor: ['#f4f4f0', '#3a8fd8'], dem: 0.9, hora: 'almoco' },
    feijao:   { nome: 'Feijão macassar', un: '1 kg', custo: 6, justo: 9, cat: 'seco', forma: 'pacote', cor: ['#8a5a3a', '#f2c230'], dem: 0.8, hora: 'almoco' },
    acucar:   { nome: 'Açúcar', un: '1 kg', custo: 4, justo: 5, cat: 'seco', forma: 'pacote', cor: ['#f4f4f0', '#e86a92'], dem: 0.7, hora: 'manha' },
    macarrao: { nome: 'Macarrão', un: '500 g', custo: 3, justo: 5, cat: 'seco', forma: 'pacote', cor: ['#f6d97a', '#2a5aa6'], dem: 0.7, hora: 'almoco' },
    bolacha:  { nome: 'Bolacha cream cracker', un: 'pacote', custo: 3, justo: 5, cat: 'seco', forma: 'caixa', cor: ['#f2c230', '#c8322b'], dem: 0.8, hora: 'tarde' },
    sardinha: { nome: 'Sardinha', un: 'lata', custo: 4, justo: 6, cat: 'seco', forma: 'lata', cor: ['#9aa3ad', '#c8322b'], dem: 0.5, hora: 'almoco' },
    sabao:    { nome: 'Sabão em barra', un: 'barra', custo: 2, justo: 3, cat: 'seco', forma: 'barra', cor: ['#5aa0d8', '#f3eee2'], dem: 0.6, hora: 'flat' },
    refri:    { nome: 'Refrigerante', un: '2 litros', custo: 7, justo: 9, cat: 'frio', forma: 'garrafa', cor: ['#3a8a3a', '#c8322b'], dem: 1.2, hora: 'almoco', sol: 1.4, chuva: 0.6 },
    agua:     { nome: 'Água mineral', un: '1,5 litro', custo: 2, justo: 4, cat: 'frio', forma: 'garrafa', cor: ['#bfe3f2', '#3a8fd8'], dem: 1, hora: 'almoco', sol: 1.6, chuva: 0.5 },
    iogurte:  { nome: 'Iogurte', un: 'garrafinha', custo: 3, justo: 5, cat: 'frio', forma: 'pote', cor: ['#f2a7bf', '#f4f4f0'], dem: 0.7, hora: 'tarde' },
    queijo:   { nome: 'Queijo coalho', un: 'peça', custo: 6, justo: 10, cat: 'frio', forma: 'queijo', cor: ['#f3e1a8', '#c98a4a'], dem: 0.6, hora: 'fim' },
    dindin:   { nome: 'Dindin', un: 'unidade', custo: 1, justo: 2, cat: 'gelado', forma: 'dindin', cor: ['#e86a92', '#f2c230'], dem: 1.6, hora: 'tarde', sol: 1.5, chuva: 0.3 },
    picole:   { nome: 'Picolé', un: 'unidade', custo: 2, justo: 4, cat: 'gelado', forma: 'picole', cor: ['#9b5fc0', '#f4f4f0'], dem: 1.1, hora: 'tarde', sol: 1.5, chuva: 0.3 },
    sorvete:  { nome: 'Sorvete', un: 'pote 2 litros', custo: 9, justo: 15, cat: 'gelado', forma: 'pote', cor: ['#f4f4f0', '#8a5a3a'], dem: 0.5, hora: 'fim', sol: 1.4, chuva: 0.5 },
    cafezinho:{ nome: 'Cafezinho', un: 'copinho', custo: 1, justo: 2, cat: 'lanche', forma: 'copo', cor: ['#f4f4f0', '#5a3a28'], dem: 1.8, hora: 'manha', chuva: 1.4, perece: true },
    cuscuz:   { nome: 'Cuscuz com ovo', un: 'prato', custo: 2, justo: 5, cat: 'lanche', forma: 'cuscuz', cor: ['#f2c230', '#f4f4f0'], dem: 1.1, hora: 'manha', perece: true },
    misto:    { nome: 'Misto quente', un: 'unidade', custo: 3, justo: 6, cat: 'lanche', forma: 'misto', cor: ['#e0a458', '#f6d97a'], dem: 0.9, hora: 'manhaTarde', perece: true },
    coxinha:  { nome: 'Coxinha', un: 'unidade', custo: 1, justo: 3, cat: 'lanche', forma: 'coxinha', cor: ['#d98a3a', '#b8742f'], dem: 1.2, hora: 'tarde', perece: true },
    pastel:   { nome: 'Pastel', un: 'unidade', custo: 2, justo: 4, cat: 'lanche', forma: 'pastel', cor: ['#e8b45a', '#c98a4a'], dem: 0.9, hora: 'almocoTarde', perece: true },
    // ----- só na barraca de praia -----
    coco:     { nome: 'Coco gelado', un: 'unidade', custo: 3, justo: 5, cat: 'frio', forma: 'coco', cor: ['#5aa03a', '#e9e3c8'], dem: 2.4, hora: 'praia', sol: 1.6, chuva: 0.3, neg: 'barraca' },
    cocada:   { nome: 'Cocada', un: 'unidade', custo: 1, justo: 3, cat: 'padaria', forma: 'barra', cor: ['#f3eee2', '#c98a4a'], dem: 1.2, hora: 'tardePraia', perece: true, neg: 'barraca' },
    castanha: { nome: 'Castanha de caju', un: 'saquinho', custo: 3, justo: 6, cat: 'seco', forma: 'pacote', cor: ['#f3eee2', '#c98a4a'], dem: 0.9, hora: 'flat', neg: 'barraca' },
    protetor: { nome: 'Protetor solar', un: 'frasco', custo: 12, justo: 20, cat: 'seco', forma: 'garrafa', cor: ['#f2c230', '#e88a3a'], dem: 0.5, hora: 'manhaPraia', sol: 2, chuva: 0.1, neg: 'barraca' },
    oculos:   { nome: 'Óculos de sol', un: 'unidade', custo: 6, justo: 15, cat: 'seco', forma: 'caixa', cor: ['#2f2f33', '#e86a92'], dem: 0.3, hora: 'praia', sol: 1.8, chuva: 0.1, neg: 'barraca' },
    tapioca:  { nome: 'Tapioca de coco', un: 'unidade', custo: 2, justo: 6, cat: 'lanche', forma: 'pastel', cor: ['#f6f0e0', '#d8c9a0'], dem: 1, hora: 'manhaPraia', perece: true, neg: 'barraca' },
    milho:    { nome: 'Milho cozido', un: 'espiga', custo: 1, justo: 4, cat: 'lanche', forma: 'milho', cor: ['#f2c230', '#8fbf4a'], dem: 1.1, hora: 'tardePraia', perece: true, neg: 'barraca' },
    caldinho: { nome: 'Caldinho de feijão', un: 'copinho', custo: 2, justo: 5, cat: 'lanche', forma: 'copo', cor: ['#f4f4f0', '#6b3a22'], dem: 0.9, hora: 'fim', chuva: 1.6, perece: true, neg: 'barraca' },
    espeto:   { nome: 'Queijo coalho assado', un: 'espeto', custo: 2, justo: 6, cat: 'lanche', forma: 'espeto', cor: ['#f3e1a8', '#c98a4a'], dem: 1.4, hora: 'praia', perece: true, neg: 'barraca' }
  };
  // produtos que valem nos dois negócios
  const AMBOS = ['agua', 'refri', 'dindin', 'picole', 'sorvete'];
  const CATS = {
    padaria: { nome: 'Padaria', onde: 'cesto de pão' },
    seco: { nome: 'Mercearia', onde: 'estante' },
    frio: { nome: 'Geladeira', onde: 'geladeira' },
    gelado: { nome: 'Freezer', onde: 'freezer' },
    lanche: { nome: 'Lanches', onde: 'bancada de lanches' }
  };
  // vagas: cada uma expõe um produto. pick é onde o freguês para para pegar
  const VAGAS = [
    { id: 'p1', cat: 'padaria', pick: [22, 9.5] }, { id: 'p2', cat: 'padaria', pick: [22, 9.5] },
    { id: 'e1', cat: 'seco', pick: [9.5, 12] }, { id: 'e2', cat: 'seco', pick: [9.5, 18] },
    { id: 'e3', cat: 'seco', pick: [9.5, 24] }, { id: 'e4', cat: 'seco', pick: [9.5, 30] },
    { id: 'o1', cat: 'seco', pick: [17.5, 18.5], precisa: 'gondola' }, { id: 'o2', cat: 'seco', pick: [21.5, 18.5], precisa: 'gondola' },
    { id: 'g1', cat: 'frio', pick: [12.5, 6.5] }, { id: 'g2', cat: 'frio', pick: [12.5, 6.5], precisa: 'geladeira2' },
    { id: 'f1', cat: 'gelado', pick: [29, 10.5], precisa: 'freezer' }, { id: 'f2', cat: 'gelado', pick: [29, 10.5], precisa: 'freezer' },
    { id: 'a1', cat: 'seco', pick: [9.5, -14], precisa: 'casa' }, { id: 'a2', cat: 'seco', pick: [9.5, -7], precisa: 'casa' },
    { id: 'a3', cat: 'frio', pick: [35.5, -12], precisa: 'casa' }, { id: 'a4', cat: 'gelado', pick: [28.5, -12], precisa: 'casa' },
    { id: 'l1', cat: 'lanche', fixo: 'cafezinho', pick: [33.5, 9.5], precisa: 'cafeteira' },
    { id: 'l2', cat: 'lanche', fixo: 'cuscuz', pick: [34.5, 9.5], precisa: 'cuscuzeira' },
    { id: 'l3', cat: 'lanche', fixo: 'misto', pick: [35.5, 9.5], precisa: 'sanduicheira' },
    { id: 'l4', cat: 'lanche', fixo: 'coxinha', pick: [37, 9.5], precisa: 'estufa' },
    { id: 'l5', cat: 'lanche', fixo: 'pastel', pick: [37.5, 9.5], precisa: 'estufa' }
  ];
  // máquinas e equipamentos: libera = produtos que passam a poder ser vendidos; vagas = espaço novo
  const MAQ = {
    freezer:     { nome: 'Freezer horizontal', custo: 150, libera: ['dindin', 'picole', 'sorvete'], txt: 'Duas vagas de gelado. Vende muito à tarde e no sol.' },
    geladeira2:  { nome: 'Geladeira de duas portas', custo: 110, libera: [], txt: 'Troca a geladeira velha: mais uma vaga de bebida ou frio.' },
    gondola:     { nome: 'Gôndola no meio da loja', custo: 90, libera: [], txt: 'Mais duas vagas de mercearia, no meio do salão.' },
    cafeteira:   { nome: 'Garrafa térmica e coador', custo: 35, libera: ['cafezinho'], txt: 'Cafezinho de copinho na bancada. Sai demais de manhã.' },
    cuscuzeira:  { nome: 'Cuscuzeira', custo: 60, libera: ['cuscuz'], txt: 'Cuscuz com ovo pro café da manhã de quem passa.' },
    sanduicheira:{ nome: 'Sanduicheira', custo: 80, libera: ['misto'], txt: 'Misto quente na hora. Margem boa.' },
    estufa:      { nome: 'Estufa de salgados', custo: 120, libera: ['coxinha', 'pastel'], txt: 'Vitrine quente para coxinha e pastel.' }
  };
  const LANCHE_MAQ = ['cafeteira', 'cuscuzeira', 'sanduicheira', 'estufa'];

  // ===== a barraca de coco na orla de Cabo Branco =====
  // as vagas ficam nos mesmos lugares da cena (mesmos ids), com outros móveis e outros produtos
  const CATS_B = {
    padaria: { nome: 'Tabuleiro', onde: 'tabuleiro de doce' },
    seco: { nome: 'Balcão', onde: 'prateleira de palha' },
    frio: { nome: 'Isopor', onde: 'isopor' },
    gelado: { nome: 'Picolé', onde: 'carrinho de picolé' },
    lanche: { nome: 'Fogo', onde: 'bancada do fogo' }
  };
  const VAGAS_B = [
    { id: 'p1', cat: 'padaria', pick: [22, 9.5] }, { id: 'p2', cat: 'padaria', pick: [22, 9.5] },
    { id: 'e1', cat: 'seco', pick: [9.5, 12] }, { id: 'e2', cat: 'seco', pick: [9.5, 18] },
    { id: 'e3', cat: 'seco', pick: [9.5, 24] },
    { id: 'g1', cat: 'frio', pick: [12.5, 6.5] }, { id: 'g2', cat: 'frio', pick: [12.5, 6.5] },
    { id: 'f1', cat: 'gelado', pick: [29, 10.5], precisa: 'freezer' }, { id: 'f2', cat: 'gelado', pick: [29, 10.5], precisa: 'freezer' },
    { id: 'l1', cat: 'lanche', fixo: 'tapioca', pick: [33.5, 9.5], precisa: 'tapioqueira' },
    { id: 'l2', cat: 'lanche', fixo: 'milho', pick: [34.5, 9.5], precisa: 'panela' },
    { id: 'l3', cat: 'lanche', fixo: 'caldinho', pick: [35.5, 9.5], precisa: 'fogareiro' },
    { id: 'l4', cat: 'lanche', fixo: 'espeto', pick: [37, 9.5], precisa: 'churrasqueira' }
  ];
  const MAQ_B = {
    freezer:      { nome: 'Carrinho de picolé', custo: 120, libera: ['dindin', 'picole', 'sorvete'], txt: 'Duas vagas de gelado. Na praia, com sol, é o que mais sai.' },
    guardasol:    { nome: 'Guarda-sóis e cadeiras', custo: 160, libera: [], txt: 'Aluga sombra na areia: renda todo dia de sol, e o povo fica mais.' },
    tapioqueira:  { nome: 'Chapa de tapioca', custo: 50, libera: ['tapioca'], txt: 'Tapioca de coco feita na hora. Sai de manhã.' },
    panela:       { nome: 'Panelão de milho', custo: 40, libera: ['milho'], txt: 'Milho cozido com manteiga, à tarde.' },
    fogareiro:    { nome: 'Fogareiro e caldeirão', custo: 70, libera: ['caldinho'], txt: 'Caldinho de feijão no fim da tarde e em dia de chuva.' },
    churrasqueira:{ nome: 'Churrasqueira de queijo', custo: 90, libera: ['espeto'], txt: 'Queijo coalho assado com orégano. O clássico da areia.' }
  };
  const NEGOCIOS = {
    bodega: { nome: 'Bodega', onde: 'Tambaú', CATS, VAGAS, MAQ,
      prods: Object.keys(PROD).filter(k => !PROD[k].neg),
      loja: { p1: 'pao', p2: null, e1: 'cafe', e2: 'flocao', e3: 'ovo', e4: 'sabao', g1: 'refri' },
      estoque: { cafe: 4, flocao: 5, ovo: 4, refri: 4, sabao: 6 } },
    barraca: { nome: 'Barraca de coco', onde: 'orla de Cabo Branco', CATS: CATS_B, VAGAS: VAGAS_B, MAQ: MAQ_B,
      prods: Object.keys(PROD).filter(k => PROD[k].neg === 'barraca' || AMBOS.includes(k)),
      loja: { p1: 'cocada', e1: 'castanha', e2: 'protetor', g1: 'coco', g2: 'agua' },
      estoque: { coco: 10, agua: 6, cocada: 4, castanha: 4, protetor: 2 } }
  };
  return { PROD, CATS, VAGAS, MAQ, LANCHE_MAQ, NEGOCIOS };
})();
