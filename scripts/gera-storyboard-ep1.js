// Gera public/episodios/ep1/storyboard.json. Uso: node scripts/gera-storyboard-ep1.js public/episodios/ep1/storyboard.json
// Os instantes sao referencias a palavras; duracoes derivadas (ex.: risco da maca) leem o timestamps.json
// da mesma pasta. Rode de novo sempre que o timestamps.json mudar (ex.: audio real).
const fs = require("fs");
const W = (i, texto, extra = {}) => ({ palavra: i, texto, ...extra });
const traco = { pressao: { espessura: 6, pontas: 0.4, variacao: 0.15 }, irregularidade: { amplitude: 1.2, ondaPx: 70 } };
const rua = {
  // esquerda alongada em multiplos de juntaPx (-400 - 4*260): as juntas da cena 2 ficam onde estavam
  semente: "rua-ep1", paredeBaseY: 1480, meioFioY: 1700, meioFioAlturaPx: 34, esquerda: -1440, direita: 1500,
  centroPerspectivaX: 550, inclinacaoMaxPx: 60,
  tijolos: [{ x: -1180, y: 700 }, { x: -860, y: 1120 }, { x: -560, y: 600 }, { x: -250, y: 980 },
    { x: 60, y: 760 }, { x: 760, y: 560 }, { x: 330, y: 1180 }, { x: 900, y: 1060 }],
  tijolo: { larguraPx: 92, alturaPx: 44 }, juntaPx: 260, traco,
};
const lapisPacote = { comprimento: 220, escala: 0.6, anguloGraus: 82, dx: 12, dy: -116 };
// onde a mao pega o lapis no pacote (palco) e a ponta relativa a mao
const pegada = { x: 806, y: 1371 };
const pontaRelativa = { x: 712 - pegada.x, y: 1384 - pegada.y };
const pacoteBase = { semente: "pacote-ep1", x: 700, y: 1500, largura: 170, altura: 112, fundoX: 34, fundoY: 40, traco };
const cabelo = { atrasoQuadros: 3, mola: "solta", ganhoRotacao: 1.4, susto: { graus: 9, esticar: 0.22, frequencia: 3, amortecimento: 4 }, quique: { graus: 7, esticar: 0.3 } };
const idle = { respiracao: { amplitudePx: 2, cicloSegundos: 3.6 }, balanco: { graus: 0.6, cicloSegundos: 4 } };
const teoBase = { semente: "teo", escala: 1.2, acompanhamentoSegundos: 0.07, cabelo, idle, deformacao: { limite: 0.08, frequencia: 2.4, amortecimento: 5 } };
const deriva = { amplitudePx: 4, grausMax: 0.2, cicloSegundos: 6 };
const cameraRua = "camera-rua-ep1";
// "?" de duvida acima da cabeca do Teo (mundo de grafite: traco parado, sem cor viva).
// Surge com estalo, balanca ~1 s e some. Mesmo modelo nas cenas 1 e 2; so mudam instante e lugar.
const interrogacaoBase = {
  duracaoSegundos: 1.0, sumirSegundos: 0.18, escala: 0.75, inclinacaoGraus: 8,
  mola: { damping: 8, stiffness: 220, mass: 0.6 },
  esticar: { intensidade: 0.22, frequencia: 3, amortecimento: 6 },
  balanco: { graus: 9, frequencia: 1.6, amortecimento: 2.2 },
  traco: { pressao: { espessura: 13, pontas: 0.35, variacao: 0.15 }, irregularidade: { amplitude: 1.2, ondaPx: 60 } },
};

// cena 1 (0 a ~13 s): caminhada longa com vida na rua. Indices: 0 Esse, 3 Téo, 4 Numa, 5 manhã,
// 6 qualquer, 7 enquanto, 8 andava, 10 rua, 12 avistou, 14 pacote, 17 calçada.
// A camera acompanha o Teo em velocidade constante (curva linear) ate ele parar em "pacote".
const fimTeo = (s) => W(3, "Téo", { borda: "fim", depois: s });
const paraEm = W(14, "pacote", { antes: 0.35 });
const depoisCalcada = (s) => W(17, "calçada", { borda: "fim", depois: s });
const camCaminhada = { de: { x: -480, y: 1150, zoom: 1.1 }, para: { x: 440, y: 1150, zoom: 1.1 } };
const poste = { semente: "poste-ep1", x: 120, baseY: 1540, topoY: 400, lado: -1, traco };
const cena1 = {
  id: "rua", cenario: "rua",
  fim: depoisCalcada(2.6),
  camera: {
    ...camCaminhada, inicioSegundos: 0, fimSegundos: paraEm, curva: "linear", deriva, semente: cameraRua,
    // ele para: a camera desacelera e fecha no pacote (mesmo enquadramento do inicio da cena 2)
    planos: [{ em: paraEm, de: camCaminhada.para, para: { x: 650, y: 1310, zoom: 1.32 } }],
  },
  rua, pacote: { ...pacoteBase, abrir: null, lapis: lapisPacote },
  // vida na rua: pedestre ao fundo, gato que cruza, poste com passarinho, folha ao vento
  // pedestre: silhueta chapada (grafiteClaro, coque, sacola, sem rosto) na ALTURA do Teo
  // (escala 2.65 ~ Teo com 1.2), na mesma calcada, no sentido contrario, passando atras dele (~6.3 s)
  pedestres: [{ semente: "pedestre-ep1", inicio: 0, fim: 15, deX: 1047, paraX: -1053, y: 1590, escala: 2.65, passosPorSegundo: 1.5 }],
  gatos: [{ semente: "gato-ep1", inicio: fimTeo(0.55), fim: fimTeo(3.55), deX: 380, paraX: -610, y: 1668, escala: 1.2, passadasPorSegundo: 2.4 }],
  postes: [poste],
  passaros: [{ semente: "passaro-ep1", x: -10, y: 368, escala: 1.1, bicarCadaSegundos: 1.3,
    voaEm: W(5, "manhã", { antes: 0.1 }), voarSegundos: 2.0, para: { x: 950, y: -260 }, batidasPorSegundo: 7 }],
  folhasVento: [{ semente: "folha-ep1", inicio: W(7, "enquanto", {}), fim: W(7, "enquanto", { depois: 2.0 }),
    de: { x: 520, y: 330 }, para: { x: 140, y: 1640 }, balancoPx: 90, balancos: 2.5, giroGraus: 35, escala: 1.0, traco }],
  // carro passando rapido no asfalto (rua movimentada), logo DEPOIS de "Esse e o Teo": a cena
  // abre so com o Teo andando, o carro passa e ele segue. Sentido contrario
  // ao Teo; em escala com ele (~4.3 m), inteiro no asfalto: o teto chega a cintura do Teo
  // (quadril em y ~1324) e ele passa NA FRENTE das pernas dele. Entra pela borda direita em
  // "Téo" fim +0.05 e sai pela esquerda em +1.15 (x calculado com a camera linear da caminhada:
  // refazer deX/paraX se o audio real mudar muito o fim de "Téo")
  carros: [{ semente: "carro-ep1", inicio: fimTeo(0.05), fim: fimTeo(1.15), deX: 1116, paraX: -1650, y: 1964, escala: 4,
    balancoPx: 1.5, balancosPorSegundo: 3, traco: { pressao: { espessura: 2, pontas: 0.4, variacao: 0.15 }, irregularidade: { amplitude: 0.4, ondaPx: 30 } } }],
  // para e ve a caixa em "pacote": "?" ao lado do cabelo
  interrogacoes: [{ ...interrogacaoBase, semente: "interrogacao-rua", em: W(14, "pacote", { antes: 0.3 }), x: 510, y: 800, escala: 0.9 }],
  sons: [
    { em: fimTeo(0.05), nome: "carro", nota: "carro passando rapido da direita para a esquerda" },
    { em: W(14, "pacote", { antes: 0.3 }), nome: "plim", nota: "\"?\" surge acima da cabeca do Teo" },
  ],
  teo: {
    ...teoBase, x: -560, y: 1610,
    poses: [
      { em: 0, pose: "neutro" },
      // chegou perto do pacote: comeca a se abaixar (continua na cena 2, mesmo lugar)
      { em: depoisCalcada(1.75), pose: "agachado", antecipacao: 0.08, antecipacaoSegundos: 0.1 },
    ],
    caminhadas: [
      // sem pressa, bracos soltos; ja entra andando (inicio antes da cena)
      { inicio: -0.6, fim: paraEm, deX: 0, paraX: 940, rampaSegundos: 0.5,
        passoPx: 40, levantarPx: 14, bracosGraus: 20, troncoGraus: 2, quiquePx: 5, quadrilPx: 4 },
      // se aproxima do pacote
      { inicio: depoisCalcada(0.2), fim: depoisCalcada(1.4), deX: 940, paraX: 1080, rampaSegundos: 0.35,
        passoPx: 34, levantarPx: 12, bracosGraus: 10, troncoGraus: 4, quiquePx: 4, quadrilPx: 4 },
    ],
    rosto: {
      trocaSegundos: 0.12, piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "neutras", boca: "fechada" },
        // assobiando
        { em: fimTeo(0.3), boca: "assobio" },
        // o gato: sorri
        { em: fimTeo(1.2), sobrancelhas: "levantadas", boca: "sorriso" },
        { em: W(4, "Numa", { antes: 0.3 }), sobrancelhas: "neutras", boca: "assobio" },
        // o passarinho voa do poste
        { em: W(5, "manhã", { antes: 0.1 }), sobrancelhas: "levantadas", boca: "fechada" },
        { em: W(6, "qualquer", { borda: "fim", depois: 0.15 }), sobrancelhas: "neutras", boca: "assobio" },
        // ve o pacote: para de assobiar, sobrancelhas sobem
        { em: W(14, "pacote", { antes: 0.6 }), boca: "fechada" },
        { em: W(14, "pacote", { antes: 0.35 }), sobrancelhas: "levantadas" },
      ],
      olhar: {
        inicial: { x: 0.6, y: 0.1 }, cabecaSegue: 0.5, atrasoCabecaSegundos: 0.1,
        chaves: [
          // "Esse e o Teo": olha para a camera
          { em: W(3, "Téo", { antes: 0.3 }), x: 0, y: 0 },
          { em: fimTeo(0.3), x: 0.6, y: 0.1 },
          // segue o gato que cruza na frente dele
          { em: fimTeo(1.3), x: 0.55, y: 0.6 },
          { em: fimTeo(2.0), x: 0.05, y: 0.75 },
          { em: fimTeo(2.5), x: -0.6, y: 0.6 },
          { em: W(4, "Numa", { antes: 0.3 }), x: 0.6, y: 0.1 },
          // o passarinho: olha para cima e acompanha o voo
          { em: W(5, "manhã", { antes: 0.05 }), x: 0.3, y: -0.9 },
          { em: W(6, "qualquer", { antes: 0.1 }), x: 0.8, y: -0.85 },
          { em: W(6, "qualquer", { borda: "fim", depois: 0.15 }), x: 0.6, y: 0.1 },
          // o pacote
          { em: W(14, "pacote", { antes: 0.3 }), x: 0.7, y: 0.85 },
        ],
      },
    },
  },
};

// cena 2: acha o lapis e ESTRANHA (sem sorrir). Indices de palavra:
// 18 Curioso, 19 resolveu, 20 abrir, 21 Dentro, 22 so, 24 lapis, 25 O, 27 estranhou.
const cortaC = W(24, "lápis", { borda: "fim", depois: 0.1 });
const pega = W(25, "O", { antes: 0.55 });
const sobe = W(25, "O", { antes: 0.5 });
const pico = W(27, "estranhou", { antes: 0.1 });
// ~2 s SEM fala depois de "estranhou": so a atuacao (instantes contados do fim da palavra)
const depois = (s) => W(27, "estranhou", { borda: "fim", depois: s });
const cena2 = {
  id: "pacote", cenario: "rua",
  transicao: { tipo: "dissolver", segundos: 0.3 },
  fim: depois(2.5),
  camera: {
    de: { x: 650, y: 1310, zoom: 1.32 }, para: { x: 690, y: 1372, zoom: 1.55 }, deriva, semente: cameraRua,
    planos: [
      { em: W(22, "só", { antes: 0.2 }), de: { x: 812, y: 1385, zoom: 4.0 }, para: { x: 814, y: 1380, zoom: 4.2 },
        deriva: { amplitudePx: 2, grausMax: 0.1, cicloSegundos: 6 } },
      // plano C: Teo de pe examinando o lapis, com o pacote vazio no quadro
      { em: cortaC, de: { x: 600, y: 1190, zoom: 1.42 }, para: { x: 590, y: 1150, zoom: 1.55 } },
    ],
  },
  rua,
  pacote: { ...pacoteBase, abrir: { em: W(21, "Dentro", { antes: 0.5 }), duracaoSegundos: 0.4 }, lapis: { ...lapisPacote, ate: pega } },
  // olha o pacote vazio e procura na rua quem deixou: o mesmo "?" (gatilho: fim de "estranhou")
  interrogacoes: [{ ...interrogacaoBase, semente: "interrogacao-pacote", em: depois(0.95), x: 640, y: 800 }],
  sons: [{ em: depois(0.95), nome: "plim", nota: "\"?\" surge acima da cabeca do Teo" }],
  teo: {
    ...teoBase, x: 520, y: 1610,
    // bracos sem passar do ponto ao levantar o lapis (a elastica parecia uma balancada)
    molaAcompanhamento: "rapida",
    poses: [
      { em: 0, pose: "agachado" },
      { em: W(21, "Dentro", { antes: 0.05 }), pose: "agachadoOlha" },
      { em: cortaC, pose: "agachado" },
      { em: sobe, pose: "examinaObjeto" },
      { em: pico, pose: "duvidaMax", mola: "elastica" },
      // examina de perto, virando o lapis
      { em: depois(0.05), pose: "examinaPerto" },
      // abaixa o lapis e olha o pacote / a rua
      { em: depois(0.95), pose: "examinaObjeto" },
      // coca a cabeca (A/B alternados), sem entender
      { em: depois(1.75), pose: "cocaCabecaA", mola: "rapida" },
      { em: depois(1.88), pose: "cocaCabecaB", mola: "rapida" },
      { em: depois(1.98), pose: "cocaCabecaA", mola: "rapida" },
      { em: depois(2.08), pose: "cocaCabecaB", mola: "rapida" },
      { em: depois(2.18), pose: "cocaCabecaA", mola: "rapida" },
      { em: depois(2.3), pose: "duvidaMax" },
    ],
    alcances: [{ em: cortaC, chegaSegundos: 0.16, soltaEm: sobe, soltaSegundos: 0.3, alvo: pegada }],
    lapisNaMao: {
      em: pega, comprimento: 220, escala: 0.5, anguloGraus: 0, deslocamento: { x: 0, y: 105 },
      pegar: { anguloPalcoGraus: lapisPacote.anguloGraus, pontaPalco: pontaRelativa, alinharSegundos: 0.6 },
    },
    rosto: {
      trocaSegundos: 0.12, piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "levantadas", boca: "fechada" },
        { em: W(19, "resolveu", { antes: 0.3 }), sobrancelhas: "cetica" },
        // ve o lapis no fundo do pacote
        { em: W(24, "lápis", { antes: 0.2 }), olhos: "aberto", sobrancelhas: "levantadas" },
        // ao pegar: duvida (nada de sorriso ate o fim da cena)
        { em: pega, olhos: "semicerrado", sobrancelhas: "cetica", boca: "tensa" },
        // pico da duvida em "estranhou"
        { em: pico, olhos: "semicerrado", sobrancelhas: "cetica", boca: "tensa" },
        // procurando na rua: olhos abrem, sobrancelhas franzem
        { em: depois(0.85), olhos: "aberto", sobrancelhas: "franzidas" },
        // cocando a cabeca: volta a duvida
        { em: depois(1.7), olhos: "semicerrado", sobrancelhas: "cetica" },
      ],
      olhar: {
        inicial: { x: 0.7, y: 0.85 }, cabecaSegue: 0.6, atrasoCabecaSegundos: 0.1,
        chaves: [
          { em: W(25, "O", { antes: 0.45 }), x: 0.55, y: -0.25 },   // o lapis na mao
          { em: pico, x: 0.5, y: -0.25 },                              // volta ao lapis: duvida maxima
          { em: depois(0.05), x: 0.45, y: 0.05 },   // o lapis de perto
          { em: depois(0.95), x: 0.8, y: 0.85 },    // o pacote vazio
          { em: depois(1.25), x: -0.95, y: -0.05 }, // a rua, um lado
          { em: depois(1.55), x: 0.95, y: -0.1 },   // o outro lado
          { em: depois(1.85), x: 0.4, y: -0.2 },    // de volta ao lapis, cocando a cabeca
        ],
      },
    },
  },
};

// ---------------- cenas 3 a 6: quarto ----------------
const path = require("path");
const TS = (() => {
  const d = JSON.parse(fs.readFileSync(path.join(path.dirname(process.argv[2]), "timestamps.json"), "utf8"));
  return Array.isArray(d) ? d : d.palavras;
})();
const T = (i, texto) => {
  if (TS[i].palavra !== texto) throw new Error(`palavra ${i}: esperava ${texto}, veio ${TS[i].palavra}`);
  return TS[i];
};
const PLANO = 0.42;
const mesa = { tampoTrasY: 1250, tampoFrenteY: 1410, esquerda: 40, direita: 1040, recuoTras: 40, chaoY: 2400, bordaPx: 14 };
const folha = { cx: 655, cy: 1330, largura: 330, profundidade: 300, plano: PLANO, giroGraus: -4 };
const janela = { x: 830, y: 560, largura: 300, altura: 400, calcada: 0.25, semente: "janela-ep1" };
const cameraQuarto = "camera-quarto-ep1";
// risco: comeca em "rabiscou" -0.3 e o ultimo traco fecha 1.75 s antes de "E" (ja na cena 4,
// logo depois do corte); a duracao vem dos tempos reais das palavras
const riscoInicioAbs = T(30, "rabiscou").inicio - 0.3;
const riscoFimAbs = T(36, "E").inicio - 1.75;
const desenhoMaca = {
  semente: "maca-ep1", x: 650, y: 1318, escala: 0.6, plano: PLANO,
  risco: { inicio: W(30, "rabiscou", { antes: 0.3 }), duracao: +(riscoFimAbs - riscoInicioAbs).toFixed(3), pausaEntreTracos: 0.2 },
  traco: {
    pressao: { espessura: 11, pontas: 0.35, variacao: 0.18 },
    irregularidade: { amplitude: 1.4, ondaPx: 60 },
    segundaPassada: { fracaoEspessura: 0.45, amplitude: 1.6 },
  },
  lapis: { comprimento: 220, anguloGraus: 24, escala: 0.95, entradaSegundos: 0.35, levantarPx: 40, balancoGraus: 3, fora: "fica", afastamento: { x: 170, y: -60 } },
  vida: {
    em: W(36, "E", { antes: 1.55 }), entradaCorSegundos: 0.2,
    estalo: { intensidade: 1, limite: 0.14, frequencia: 2.6, amortecimento: 5 },
    ferver: { quadrosPorPasso: 3, amplitude: 0.8, ondaPx: 55 },
  },
  someEm: W(36, "E", { antes: 0.75 }),
};
const realMaca = {
  em: W(36, "E", { antes: 0.75 }), saltoSegundos: 0.6, alturaPx: 90, levantar: 0.45, esticar: 0.12,
  pouso: { limite: 0.18, frequencia: 2.8, amortecimento: 6 },
};
// nas cenas 5 e 6 a maca ja pousou ha muito tempo
const realPousada = { ...realMaca, em: -30 };
// a mao pega a maca por baixo (perto da base) e a maca fica acima da mao
const SEGURA_Y = 50;
const centroMaca = { x: 650, y: 1284 + SEGURA_Y };
const teoQuarto = {
  semente: "teo", x: 470, y: 1700, escala: 1.35, acompanhamentoSegundos: 0.07, cabelo, idle,
  deformacao: { limite: 0.08, frequencia: 2.4, amortecimento: 5 },
};
const lapisMesaBase = { x: 1000, y: 1385, anguloGraus: -96, escala: 0.8, comprimento: 220 };

const cena3 = {
  id: "rabisco", cenario: "quarto",
  fim: W(36, "E", { antes: 2.0 }),
  camera: { de: { x: 560, y: 1150, zoom: 1.12 }, para: { x: 650, y: 1300, zoom: 1.7 },
    deriva: { amplitudePx: 3, grausMax: 0.15, cicloSegundos: 7 }, semente: cameraQuarto },
  mesa, folha, janela,
  desenho: { nome: "maca", config: desenhoMaca },
  teo: {
    ...teoQuarto,
    poses: [{ em: 0, pose: "sentadoMesa" }],
    rosto: {
      trocaSegundos: 0.12, piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "neutras", boca: "fechada" },
        { em: W(30, "rabiscou", { antes: 0.5 }), olhos: "semicerrado", sobrancelhas: "neutras", boca: "sorriso" },
        { em: W(33, "Só", { antes: 0.3 }), sobrancelhas: "cetica" },
        { em: W(35, "testar", { borda: "fim", depois: 0.4 }), sobrancelhas: "neutras" },
      ],
      olhar: {
        inicial: { x: 0.5, y: 0.75 }, cabecaSegue: 0.3, atrasoCabecaSegundos: 0.12,
        // acompanha a ponta do lapis pela maca (aprox.)
        chaves: [
          { em: W(30, "rabiscou", { antes: 0.2 }), x: 0.35, y: 0.7 },
          { em: W(32, "maçã", {}), x: 0.6, y: 0.65 },
          { em: W(35, "testar", { borda: "fim", depois: 0.5 }), x: 0.65, y: 0.85 },
          { em: W(35, "testar", { borda: "fim", depois: 2.0 }), x: 0.4, y: 0.9 },
          { em: W(35, "testar", { borda: "fim", depois: 3.5 }), x: 0.55, y: 0.6 },
        ],
      },
    },
  },
};

const cena4 = {
  id: "maca-real", cenario: "quarto",
  // ancorado no fim de "real": a cena 5 comeca com ~2.95 s sem fala (pega, cheira e morde)
  fim: W(40, "real", { borda: "fim", depois: 1.4 }),
  camera: { de: { x: 600, y: 1210, zoom: 1.3 }, para: { x: 625, y: 1235, zoom: 1.45 },
    deriva: { amplitudePx: 3, grausMax: 0.15, cicloSegundos: 7 }, semente: cameraQuarto },
  mesa, folha, janela,
  desenho: { nome: "maca", config: desenhoMaca },
  maca: { desenho: desenhoMaca, real: realMaca },
  teo: {
    ...teoQuarto,
    poses: [{ em: 0, pose: "sentadoMesa" }],
    sustos: [{ em: W(36, "E", { antes: 1.4 }), intensidade: 1.0 }],
    rosto: {
      trocaSegundos: 0.12, piscar: {},
      expressoes: [
        { em: 0, olhos: "semicerrado", sobrancelhas: "neutras", boca: "sorriso" },
        { em: W(36, "E", { antes: 1.65 }), olhos: "arregalado", sobrancelhas: "levantadas", boca: "aberta" },
        { em: W(40, "real", { antes: 0.4 }), olhos: "aberto", sobrancelhas: "levantadas", boca: "fechada" },
        { em: W(40, "real", { borda: "fim", depois: 0.6 }), olhos: "aberto", sobrancelhas: "levantadas", boca: "sorriso" },
      ],
      olhar: {
        inicial: { x: 0.5, y: 0.75 }, cabecaSegue: 0.4, atrasoCabecaSegundos: 0.1,
        chaves: [
          { em: W(36, "E", { antes: 0.8 }), x: 0.4, y: 0.2 },
          { em: W(36, "E", { antes: 0.1 }), x: 0.45, y: 0.45 },
        ],
      },
    },
  },
};

// cena 5 (revisada): a maca e 100% real POR DENTRO (polpa creme, miolo, sementes).
// Narracao: 38 Real, 39 Doce, 40 Crocante, 41 Mas, 42 tudo, 43 tem, 44 um, 45 preço,
// 46 O, 47 lápis, 48 ficou, 49 um, 50 pouco, 51 menor. Antes de "Real" ha ~2.95 s SEM fala
// (pega, cheira, morde) e ~0.65 s mastigando surpreso antes do inserto, entao a atuacao e contada para tras a partir de "Real".
const antesReal = (s) => W(41, "Real", { antes: s });
const pegaMaca = antesReal(2.85);
const mordeu = antesReal(0.9);
const balaoEm = W(43, "Crocante", { borda: "fim", antes: 0.1 });
const afasta = antesReal(0.76);
// mastigar: a boca alterna entre "mastiga" e `fechadaOu` a cada `passo` s (trocaSegundos faz a transicao)
const mastigar = (ref, deS, ateS, passo, fechadaOu) => {
  const chaves = [];
  let k = 0;
  for (let s = deS; s < ateS - 1e-6; s += passo, k++) {
    chaves.push({ em: { ...ref, depois: +((ref.depois ?? 0) + s).toFixed(3) }, boca: k % 2 === 0 ? "mastiga" : fechadaOu });
  }
  chaves.push({ em: { ...ref, depois: +((ref.depois ?? 0) + ateS).toFixed(3) }, boca: fechadaOu });
  return chaves;
};
const cena5 = {
  id: "mordida", cenario: "quarto",
  fim: W(55, "O", { antes: 0.3 }),
  camera: {
    de: { x: 590, y: 1130, zoom: 1.4 }, para: { x: 575, y: 1100, zoom: 1.5 },
    deriva: { amplitudePx: 3, grausMax: 0.15, cicloSegundos: 7 }, semente: cameraQuarto,
    planos: [
      // B: inserto da maca mordida em "Real": polpa creme, miolo e sementes
      { em: antesReal(0.1), de: { x: 728, y: 968, zoom: 3.0 }, para: { x: 728, y: 966, zoom: 3.2 },
        deriva: { amplitudePx: 2, grausMax: 0.1, cicloSegundos: 6 } },
      // C: o Teo saboreando ("Doce. Crocante."), depois sonha com o que mais vai desenhar (balao)
      //    enquanto o narrador avisa "Mas tudo tem um preço"
      { em: W(41, "Real", { borda: "fim", depois: 0.25 }), de: { x: 560, y: 1060, zoom: 1.45 }, para: { x: 555, y: 1045, zoom: 1.5 } },
      // D: close no lapis deitado, que encolhe AO VIVO antes de "menor"
      { em: W(49, "O", { antes: 0.15 }), de: { x: 900, y: 1380, zoom: 3.0 }, para: { x: 905, y: 1376, zoom: 3.25 },
        deriva: { amplitudePx: 2, grausMax: 0.1, cicloSegundos: 6 } },
      // E: de volta ao Teo, agora preocupado
      { em: W(54, "menor", { borda: "fim", depois: 0.1 }), de: { x: 565, y: 1060, zoom: 1.55 }, para: { x: 562, y: 1050, zoom: 1.6 } },
    ],
  },
  mesa, folha, janela,
  maca: { desenho: desenhoMaca, real: realPousada, naMao: { em: pegaMaca, deslocamento: { x: 0, y: -SEGURA_Y } },
    mordidaEm: mordeu },
  lapisMesa: { ...lapisMesaBase,
    encolher: { em: W(54, "menor", { antes: 0.35 }), segundos: 0.25, para: 185, achatar: 0.15, frequencia: 3, amortecimento: 6 } },
  // a ideia: depois de "Crocante" ele sonha com o que mais pode desenhar; some no corte para o lapis
  pensamento: {
    semente: "ideias-ep1",
    em: balaoEm,
    ate: W(49, "O", { antes: 0.15 }),
    x: 430, y: 560, largura: 390, altura: 290,
    // acima e a esquerda do cabelo (nao em cima da ponta)
    origem: { x: 405, y: 768 },
    intervaloSegundos: 0.07, gomos: 9,
    mola: { damping: 15, stiffness: 180, mass: 0.6 },
    pausaEntreTracos: 0.05,
    contorno: { pressao: { espessura: 7, pontas: 0.35, variacao: 0.15 }, irregularidade: { amplitude: 1.2, ondaPx: 60 } },
    traco: { pressao: { espessura: 12, pontas: 0.35, variacao: 0.18 }, irregularidade: { amplitude: 1.4, ondaPx: 60 }, segundaPassada: null },
    ideias: [
      { desenho: "casa", x: -95, y: -48, escala: 0.55, inicio: { ...balaoEm, depois: 0.2 }, duracao: 0.35 },
      { desenho: "estrela", x: 80, y: -66, escala: 0.5, inicio: { ...balaoEm, depois: 0.5 }, duracao: 0.3 },
      { desenho: "foguete", x: -40, y: 62, escala: 0.48, inicio: { ...balaoEm, depois: 0.8 }, duracao: 0.35 },
      { desenho: "pipa", x: 105, y: 46, escala: 0.4, inicio: { ...balaoEm, depois: 1.1 }, duracao: 0.35 },
    ],
  },
  teo: {
    ...teoQuarto,
    poses: [
      { em: 0, pose: "sentadoMesa" },
      { em: pegaMaca, pose: "segurarMaca", antecipacao: 0.1, antecipacaoSegundos: 0.12 },
      { em: antesReal(1.1), pose: "morderMaca", mola: "rapida" },
      { em: afasta, pose: "segurarMaca" },
    ],
    alcances: [
      { em: antesReal(3.1), chegaSegundos: 0.22, soltaEm: pegaMaca, soltaSegundos: 0.3, alvo: centroMaca },
      // leva a maca ate a boca (o lado mordido encosta no rosto)
      { em: antesReal(1.12), chegaSegundos: 0.18, soltaEm: afasta, soltaSegundos: 0.3, alvo: { x: 568, y: 1032 } },
    ],
    rosto: {
      trocaSegundos: 0.12, piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "levantadas", boca: "sorriso" },
        // cheira
        { em: antesReal(1.87), olhos: "fechado", sobrancelhas: "levantadas", boca: "sorriso" },
        { em: antesReal(1.15), olhos: "feliz", sobrancelhas: "levantadas", boca: "aberta" },
        // mordeu: mastiga com os olhos ARREGALADOS (surpresa: e de verdade)
        { em: { ...mordeu, depois: 0.05 }, olhos: "arregalado", sobrancelhas: "levantadas", boca: "fechada" },
        ...mastigar(mordeu, 0.2, 1.5, 0.17, "fechada"),
        // de volta ao Teo antes de "Doce": SORRISO DE PRAZER, mastigando
        { em: W(42, "Doce", { antes: 0.25 }), olhos: "feliz", sobrancelhas: "levantadas", boca: "sorriso" },
        ...mastigar(W(42, "Doce", { antes: 0.25 }), 0.2, 1.4, 0.2, "sorriso"),
        // saboreia o "Crocante" de olhos fechados
        { em: W(43, "Crocante", { antes: 0.25 }), olhos: "fechado" },
        // abre os olhos para o balao: sorri pensando no que o lapis pode criar
        { em: W(43, "Crocante", { borda: "fim", antes: 0.2 }), olhos: "aberto", sobrancelhas: "levantadas", boca: "sorriso" },
        // depois do close do lapis encolhendo: PREOCUPADO (troca fora de quadro, no close:
        // o corte de volta ja cai no rosto preocupado)
        { em: W(54, "menor", { borda: "fim", antes: 0.2 }), olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
      ],
      olhar: {
        inicial: { x: 0.45, y: 0.45 }, cabecaSegue: 0.4, atrasoCabecaSegundos: 0.1,
        chaves: [
          { em: pegaMaca, x: 0.3, y: 0 },
          // olha o buraco da mordida
          { em: afasta, x: 0.3, y: 0.1 },
          // saboreando: olha para cima, satisfeito
          { em: W(42, "Doce", { antes: 0.25 }), x: 0.1, y: -0.3 },
          // olha para cima, para o balao
          { em: W(43, "Crocante", { borda: "fim", antes: 0.2 }), x: -0.35, y: -0.85 },
          // no corte de volta, ja olhando o lapis menor (troca durante o close)
          { em: W(54, "menor", { borda: "fim", antes: 0.2 }), x: 0.8, y: 0.7 },
        ],
      },
    },
  },
};

const cena6 = {
  id: "vulto", cenario: "quarto",
  fim: W(69, "lápis", { borda: "fim", depois: 0.4 }),
  camera: {
    de: { x: 600, y: 1200, zoom: 1.35 }, para: { x: 610, y: 1190, zoom: 1.42 },
    deriva: { amplitudePx: 3, grausMax: 0.15, cicloSegundos: 7 }, semente: cameraQuarto,
    planos: [
      { em: W(63, "alguém", { antes: 0.25 }), de: { x: 830, y: 560, zoom: 2.4 }, para: { x: 835, y: 575, zoom: 2.7 },
        deriva: { amplitudePx: 2, grausMax: 0.1, cicloSegundos: 6 } },
    ],
  },
  mesa, folha, janela,
  // o vulto so aparece no corte para a janela (decisao do usuario)
  perseguidor: { x: 805, y: 712, escala: 0.42, desde: W(63, "alguém", { antes: 0.25 }),
    // olha para os dois lados da rua (ninguem vendo?) e encara a janela em "olho"
    viradas: [
      { em: W(63, "alguém", { depois: 0.1 }), para: -1, segundos: 0.22 },
      { em: W(64, "também", { depois: 0.15 }), para: 1, segundos: 0.3 },
      { em: W(67, "olho", { antes: 0.35 }), para: 0, segundos: 0.22 },
    ] },
  maca: { desenho: desenhoMaca, real: realPousada, naMao: { em: -30, deslocamento: { x: 0, y: -SEGURA_Y } }, mordidaEm: -30 },
  lapisMesa: { ...lapisMesaBase, comprimento: 185 },
  pretoEm: W(69, "lápis", {}),
  teo: {
    ...teoQuarto,
    poses: [{ em: 0, pose: "segurarMaca" }],
    quiques: [{ inicio: 0, fim: W(59, "não", { antes: 0.3 }), cicloSegundos: 0.26, amplitudePx: 5 }],
    rosto: {
      trocaSegundos: 0.12, piscar: {},
      expressoes: [
        { em: 0, olhos: "feliz", sobrancelhas: "levantadas", boca: "aberta" },
        { em: W(59, "não", { antes: 0.3 }), olhos: "feliz", sobrancelhas: "levantadas", boca: "sorriso" },
      ],
      olhar: { inicial: { x: 0.3, y: 0.1 }, cabecaSegue: 0.4, atrasoCabecaSegundos: 0.1, chaves: [] },
    },
  },
};

// cena 7: vinheta final (sem fala; instantes em segundos da cena). Entra em corte seco depois
// do preto da cena 6. Estilo da referencia public/referencias/vinheta-anedotas.png. O titulo e o
// NOME DO CANAL (src/estilo/canal.ts; nada de texto aqui) e nada embaixo dele (misterio).
// Liga/desliga: VINHETA_LIGADA (cena inteira) e TEO_NA_VINHETA. FONTE_VINHETA: "baloo2"
// (Baloo 2 ExtraBold), "fredoka" (Fredoka Bold) ou "nunito" (Nunito Black); comparacao lado a
// lado no laboratorio (ComparaFontesVinheta). Laboratorio da cena: TesteVinheta.
const VINHETA_LIGADA = true;
const TEO_NA_VINHETA = true;
const FONTE_VINHETA = "baloo2";
const cena7 = {
  id: "vinheta", cenario: "vinheta", ativa: VINHETA_LIGADA,
  duracaoSegundos: 4.0,
  // quadro inteiro (zoom 1): titulo grande no centro; o Teo embaixo em plano medio (da cintura
  // para cima, pernas fora do quadro), para nao empurrar o titulo para o alto
  camera: { de: { x: 540, y: 960, zoom: 1 }, deriva: { amplitudePx: 3, grausMax: 0.1, cicloSegundos: 6 }, semente: "camera-vinheta" },
  vinheta: {
    semente: "vinheta",
    // letras cheias, uma linha so, ~90% da largura; cada letra com inclinacao e altura proprias
    titulo: {
      fonte: FONTE_VINHETA, x: 540, y: 960, larguraPx: 960, corpoMaxPx: 320,
      mao: { inclinacaoGraus: 4, deslocamentoPx: 7 },
      inicio: 0.25, intervaloSegundos: 0.17,
      mola: { damping: 9, stiffness: 200, mass: 0.6 },
      estalo: { intensidade: 0.25, frequencia: 3, amortecimento: 6 },
    },
    // tres tracinhos grossos e curtos irradiando de cima do meio do titulo (medidas em corpos)
    tracinhos: { em: 1.7, intervaloSegundos: 0.07, angulosGraus: [-135, -90, -45],
      centro: { x: 0, y: -0.78 }, raio: 0.22, comprimento: 0.3, espessura: 0.07,
      mola: { damping: 8, stiffness: 260, mass: 0.5 } },
    // arco suave (meio mais alto), mais grosso no meio; riscado da direita para a esquerda
    sublinhado: { abaixo: 0.34, sobraPx: -30, curvaPx: -18, espessuraMeioPx: 20, espessuraPontasPx: 6,
      risco: { inicio: 1.85, duracao: 0.4 } },
    // o mesmo lapis do episodio, do tamanho em que terminou (continuidade: 185); a ponta passa por
    // baixo das letras enquanto elas nascem
    lapis: { comprimento: 185, escala: 1.0, anguloGraus: 24, balancoGraus: 3,
      entraDe: { x: 1180, y: 700 }, saiPara: { x: -240, y: 1250 }, entradaSegundos: 0.25,
      abaixo: 0.1, rabiscoPx: 14, levantarPx: 120 },
    mostrarTeo: TEO_NA_VINHETA,
    // entra pela direita, para embaixo do titulo, aponta para ele e pisca para a camera
    teo: {
      // comeca fora do quadro (direita) e para em x ~790; pes abaixo do quadro (plano medio)
      ...teoBase, x: 1370, y: 2120,
      // braco chega direto na pose de apontar (sem passar por cima da cabeca)
      molaAcompanhamento: "rapida",
      poses: [
        { em: 0, pose: "neutro" },
        { em: 2.4, pose: "apontaCima" },
      ],
      caminhadas: [{ inicio: 1.6, fim: 2.4, deX: 0, paraX: -580, rampaSegundos: 0.3,
        passoPx: 40, levantarPx: 14, bracosGraus: 20, troncoGraus: 2, quiquePx: 5, quadrilPx: 4 }],
      rosto: {
        // sem piscar natural: so a piscadela (4 s de cena)
        trocaSegundos: 0.12, piscar: false,
        expressoes: [{ em: 0, olhos: "aberto", sobrancelhas: "levantadas", boca: "sorriso" }],
        olhar: { inicial: { x: -0.7, y: 0 }, cabecaSegue: 0.4, atrasoCabecaSegundos: 0.1,
          chaves: [{ em: 2.35, x: -0.6, y: -0.8 }, { em: 2.85, x: 0, y: 0 }] },
        piscadelas: [{ em: 3.0, lado: "direito", fecharSegundos: 0.08, segurarSegundos: 0.25, abrirSegundos: 0.12 }],
      },
    },
  },
  sons: [
    { em: 0.25, nome: "lapis-riscando", nota: "letras nascendo uma a uma, ate 1.61 s" },
    { em: 1.7, nome: "pop", nota: "tracinhos (tres pops em sequencia, 0.07 s)" },
    { em: 1.85, nome: "lapis-riscando", nota: "sublinhado, ate 2.25 s" },
    { em: 2.25, nome: "clique", nota: "fim do sublinhado" },
  ],
};

const sb = { fps: 30, largura: 1080, altura: 1920, cenas: [cena1, cena2, cena3, cena4, cena5, cena6, cena7] };
fs.writeFileSync(process.argv[2], JSON.stringify(sb, null, 2));
