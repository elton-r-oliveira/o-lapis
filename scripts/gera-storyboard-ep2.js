// Gera public/episodios/ep2/storyboard.json. Uso: node scripts/gera-storyboard-ep2.js public/episodios/ep2/storyboard.json
// Autocontido (nao importa nada do ep1: o que e igual foi copiado). Os instantes sao referencias a palavras;
// duracoes derivadas (risco do skate e da casca de banana) leem o timestamps.json da mesma pasta.
// Rode de novo sempre que o timestamps.json mudar (ex.: audio real).
// Documento legivel e lista de pecas novas: public/episodios/ep2/storyboard-ep2.md
const fs = require("fs");
const path = require("path");

const W = (i, texto, extra = {}) => ({ palavra: i, texto, ...extra });
const TS = (() => {
  const d = JSON.parse(fs.readFileSync(path.join(path.dirname(process.argv[2]), "timestamps.json"), "utf8"));
  return Array.isArray(d) ? d : d.palavras;
})();
const T = (i, texto) => {
  if (TS[i].palavra !== texto) throw new Error(`palavra ${i}: esperava ${texto}, veio ${TS[i].palavra}`);
  return TS[i];
};
const r3 = (v) => +v.toFixed(3);
/** Desloca um Momento (numero da cena ou referencia a palavra) em `s` segundos. */
const mais = (m, s) => {
  if (s === 0) return m;
  if (typeof m === "number") return r3(m + s);
  return s > 0 ? { ...m, depois: r3((m.depois ?? 0) + s) } : { ...m, antes: r3((m.antes ?? 0) - s) };
};
/**
 * Trajeto em x ABSOLUTO do palco -> caminhadas (deX/paraX relativos a x0, como no Boneco).
 * Cada trecho comeca onde o anterior terminou. `atraso` empurra inicio e fim (perseguidores).
 */
const trajeto = (x0, trechos, atraso = 0) => {
  let x = x0;
  return trechos.map(({ inicio, fim, ate, ...estilo }) => {
    const c = { inicio: mais(inicio, atraso), fim: mais(fim, atraso), deX: x - x0, paraX: ate - x0, ...estilo };
    x = ate;
    return c;
  });
};

// ---------------- copiado do ep1 (mesmo estilo e valores) ----------------
const traco = { pressao: { espessura: 6, pontas: 0.4, variacao: 0.15 }, irregularidade: { amplitude: 1.2, ondaPx: 70 } };
const cabelo = { atrasoQuadros: 3, mola: "solta", ganhoRotacao: 1.4, susto: { graus: 9, esticar: 0.22, frequencia: 3, amortecimento: 4 }, quique: { graus: 7, esticar: 0.3 } };
const idle = { respiracao: { amplitudePx: 2, cicloSegundos: 3.6 }, balanco: { graus: 0.6, cicloSegundos: 4 } };
const deformacao = { limite: 0.08, frequencia: 2.4, amortecimento: 5 };
// Marcha do Teo no ep. 2: ciclo UNICO de andar e correr guiado pela velocidade (src/components/boneco/marcha.ts,
// mesmos valores de MARCHA_TEO em src/laboratorio/TesteCorrida.tsx). Com marcha, o estilo de cada caminhada e
// ignorado: valem so tempos, posicoes, rampaSegundos e emenda (numa emenda ele acelera continuamente).
const marchaAntiga = {
  andar: { velocidade: 160, passoPx: 70, levantarPx: 16, bracosGraus: 20, troncoGraus: 4, quiquePx: 5, quadrilPx: 5, dobraCotoveloGraus: 20, cabecaBalancoGraus: 1, achatar: 0.02, cabeloGraus: 4 },
  correr: { velocidade: 420, passoPx: 125, levantarPx: 42, bracosGraus: 42, troncoGraus: 11, quiquePx: 12, quadrilPx: 6, dobraCotoveloGraus: 80, cabecaBalancoGraus: 2.5, achatar: 0.06, cabeloGraus: 12 },
  virar: 0.9, olharX: 0.9, molaRosto: "elastica",
};
// Ciclo FLUIDO (aprovado; MARCHA_TEO_FLUIDO em src/laboratorio/TesteCorrida.tsx): continuo pela fase, sem quique
// por pisada, cadencia em quadros inteiros (15 -> 10 por passo), fase de voo na corrida, achatar quase nulo.
// Vale em todas as cenas com o Teo andando/correndo (fuga-casa, skate, banana, beco); a vinheta fica no antigo.
const marcha = {
  ...marchaAntiga,
  andar: { ...marchaAntiga.andar, achatar: 0 },
  correr: { ...marchaAntiga.correr, achatar: 0.015 },
  fluido: {
    fps: 30,
    quadrosPorPasso: { andar: 15, correr: 10 },
    apoio: { andar: 0.6, correr: 0.36 },
    chutePx: { andar: 4, correr: 45 },
    alcancePx: { andar: 8, correr: 40 },
    afundarPx: { andar: 2, correr: 6 },
    vooPx: 8,
    levantarPx: { andar: 18, correr: 60 },
    picoBalanco: { andar: 0.5, correr: 0.35 },
    cabeca: { graus: 1.5, atrasoPasso: 0.15 },
  },
};
const teoBase = { semente: "teo", escala: 1.2, acompanhamentoSegundos: 0.07, cabelo, idle, deformacao, marcha };
// Camera acompanhando o Teo (pan lateral): ele a ~1/3 da borda de tras, espaco livre na frente do rosto; quem vem
// atras (os tres) abre o enquadramento para caber, ate 66% do quadro (sobra ~1/3 na frente do rosto). Nas
// perseguicoes os tres vem 300 px atras dele e 200 px um do outro, com zoom ~0.72: cabem os quatro.
const seguir = { fracaoAtras: 1 / 3, maxFracaoAtras: 0.66, margemAtrasPx: 60, suavizarSegundos: 0.6 };
const teoQuarto = { semente: "teo", x: 470, y: 1700, escala: 1.35, acompanhamentoSegundos: 0.07, cabelo, idle, deformacao };
const deriva = { amplitudePx: 4, grausMax: 0.2, cicloSegundos: 6 };
const derivaQuarto = { amplitudePx: 3, grausMax: 0.15, cicloSegundos: 7 };
const derivaClose = { amplitudePx: 2, grausMax: 0.1, cicloSegundos: 6 };
const tracoDesenho = {
  pressao: { espessura: 11, pontas: 0.35, variacao: 0.18 },
  irregularidade: { amplitude: 1.4, ondaPx: 60 },
  segundaPassada: { fracaoEspessura: 0.45, amplitude: 1.6 },
};
const vidaPadrao = {
  entradaCorSegundos: 0.2,
  estalo: { intensidade: 1, limite: 0.14, frequencia: 2.6, amortecimento: 5 },
  ferver: { quadrosPorPasso: 3, amplitude: 0.8, ondaPx: 55 },
};
const rosto = (expressoes, olhar) => ({ trocaSegundos: 0.12, piscar: {}, expressoes, olhar });

// quarto (ultima cena de quarto do ep1, "vulto")
const PLANO = 0.42;
const mesa = { tampoTrasY: 1250, tampoFrenteY: 1410, esquerda: 40, direita: 1040, recuoTras: 40, chaoY: 2400, bordaPx: 14 };
const folha = { cx: 655, cy: 1330, largura: 330, profundidade: 300, plano: PLANO, giroGraus: -4 };
const janela = { x: 830, y: 560, largura: 300, altura: 400, calcada: 0.25, semente: "janela-ep1" };
const cameraQuarto = "camera-quarto-ep1";
const lapisMesaBase = { x: 1000, y: 1385, anguloGraus: -96, escala: 0.8, comprimento: 220 };
// A maca do ep1 ja e real, mordida e esta na mao desde muito antes da cena: os instantes dela sao
// numeros NEGATIVOS da cena (nada aqui aponta para palavras do ep1).
const desenhoMacaPassado = {
  semente: "maca-ep1", x: 650, y: 1318, escala: 0.6, plano: PLANO,
  risco: { inicio: -40, duracao: 7, pausaEntreTracos: 0.2 },
  traco: tracoDesenho,
  lapis: { comprimento: 220, anguloGraus: 24, escala: 0.95, entradaSegundos: 0.35, levantarPx: 40, balancoGraus: 3, fora: "fica", afastamento: { x: 170, y: -60 } },
  vida: { em: -33, ...vidaPadrao },
  someEm: -32,
};
const realMacaPassada = {
  em: -32, saltoSegundos: 0.6, alturaPx: 90, levantar: 0.45, esticar: 0.12,
  pouso: { limite: 0.18, frequencia: 2.8, amortecimento: 6 },
};
const SEGURA_Y = 50;

// ---------------- lapis (continuidade: 185 -> 150 (skate) -> 140 (banana)) ----------------
// Na mao: mesma pegada do ep1 (escala 0.5, ponta para fora do antebraco). A ponta fica a
// comprimento x escala - 5 da mao, para a mao segurar sempre a ponta de tras (o lapis encolhe).
const deslocamentoMao = (comprimento) => ({ x: 0, y: r3(comprimento * 0.5 - 5) });
const lapisMao = (comprimento) => ({ comprimento, escala: 0.5, anguloGraus: 0, deslocamento: deslocamentoMao(comprimento) });
/** Troca de comprimento do lapis na mao (campo novo `lapisNaMao.trocas`). */
const troca = (em, comprimento) => ({ em, comprimento, deslocamento: deslocamentoMao(comprimento) });
// Lapis do Desenho na rua: escala de palco 0.6 = 0.5 (mao) x 1.2 (Teo na rua): o mesmo lapis.
const lapisDesenho = { escala: 0.6, entradaSegundos: 0.3, levantarPx: 40, balancoGraus: 3, fora: "mao" };

// ---------------- perseguidores ----------------
// Um modelo repetido (Perseguidor), tres sementes. Na rua: escala 1.65 (~808 px do chao a copa do
// chapeu, a altura do Teo com cabelo em escala 1.2) e numa faixa da calcada um pouco atras do Teo
// (y 1525; o Teo pisa em 1610). Atrasos 0 / 0.05 / 0.09 s: sincronizados, mas nao mecanicos.
const ESCALA_P = 1.5; // copa do chapeu na altura do cabelo do Teo (revisao: 1.65 lia como gigante)
const Y_P_RUA = 1525;
const ATRASO_P = [0, 0.05, 0.09];
const olhaFrente = [{ em: 0, para: 0.8, segundos: 0.01 }];
// estilos de passo (Caminhada; no Perseguidor bracosGraus = balanco da maleta, quadrilPx sem uso)
const pAndar = { rampaSegundos: 0.3, passoPx: 45, levantarPx: 14, bracosGraus: 8, troncoGraus: 2, quiquePx: 4, quadrilPx: 0 };
const pAndarRapido = { rampaSegundos: 0.2, passoPx: 48, levantarPx: 16, bracosGraus: 10, troncoGraus: 3, quiquePx: 5, quadrilPx: 0 };
const pCorrida = { rampaSegundos: 0.15, passoPx: 73, levantarPx: 22, bracosGraus: 14, troncoGraus: 6, quiquePx: 8, quadrilPx: 0 };
const pTrote = { rampaSegundos: 0.15, passoPx: 50, levantarPx: 18, bracosGraus: 12, troncoGraus: 5, quiquePx: 7, quadrilPx: 0 };
const pLento = { rampaSegundos: 0.4, passoPx: 40, levantarPx: 10, bracosGraus: 4, troncoGraus: 0, quiquePx: 2, quadrilPx: 0 };
/** Tres perseguidores; `porK(k, atraso)` devolve os campos de cada um (k = 0, 1, 2). Lista de tras para a frente. */
const tres = (porK) =>
  [2, 1, 0].map((k) => ({ semente: `perseguidor-${k + 1}`, escala: ESCALA_P, y: Y_P_RUA, maleta: {}, viradas: olhaFrente, ...porK(k, ATRASO_P[k]) }));

// estilos de passo do Teo
const tAndarRapido = { rampaSegundos: 0.3, passoPx: 52, levantarPx: 16, bracosGraus: 26, troncoGraus: 4, quiquePx: 6, quadrilPx: 5 };
const tAndarMaisRapido = { rampaSegundos: 0.2, passoPx: 66, levantarPx: 20, bracosGraus: 32, troncoGraus: 6, quiquePx: 8, quadrilPx: 6 };
const tCorrida = { rampaSegundos: 0.25, passoPx: 130, levantarPx: 42, bracosGraus: 40, troncoGraus: 10, quiquePx: 12, quadrilPx: 6 };
const tPassoCurto = { rampaSegundos: 0.15, passoPx: 36, levantarPx: 12, bracosGraus: 8, troncoGraus: 2, quiquePx: 3, quadrilPx: 3 };
// deslizar de skate (marcha sem passos: o corpo anda, as pernas ficam na pose "skate")
const tSkate = { ...tPassoCurto, deslizar: true };

// ---------------- rua (a mesma rua do ep1, outro trecho, mais comprida para a direita) ----------------
// Tijolos longe da porta (x 300) e das areas de desenho (skate na parede: x 5070-5380, y 1120-1200).
const rua = {
  semente: "rua-ep2", paredeBaseY: 1480, meioFioY: 1700, meioFioAlturaPx: 34, esquerda: -1440, direita: 7800,
  centroPerspectivaX: 550, inclinacaoMaxPx: 60,
  tijolos: [
    { x: -900, y: 700 }, { x: -560, y: 1120 }, { x: -260, y: 640 }, { x: 20, y: 620 }, { x: 560, y: 1050 },
    { x: 880, y: 700 }, { x: 1250, y: 1120 }, { x: 1560, y: 640 }, { x: 1900, y: 980 }, { x: 2240, y: 600 },
    { x: 2600, y: 1100 }, { x: 2950, y: 700 }, { x: 3250, y: 1060 }, { x: 3650, y: 560 }, { x: 4300, y: 1080 },
    { x: 4650, y: 680 }, { x: 4560, y: 1080 }, { x: 5350, y: 580 }, { x: 5700, y: 1150 }, { x: 6050, y: 760 },
    { x: 6400, y: 1000 }, { x: 6750, y: 640 }, { x: 7100, y: 1050 }, { x: 7400, y: 700 },
  ],
  tijolo: { larguraPx: 92, alturaPx: 44 }, juntaPx: 260, traco,
};
const cameraRua = "camera-rua-ep2";

// =====================================================================================
// Cena 1 (quarto): abre no MESMO enquadramento do fim do ep1 (janela, um vulto parado), chegam mais
// dois; corte (plano) para dentro: o Teo rindo de costas para a janela se vira e ve os tres; os tres
// viram a cabeca juntos para o lapis; close no lapis na mesa.
// Indices: 0 Do ... 4 janela, 7 tres | 8 E, 10 olhavam, 13 mesmo, 14 lugar, 15 o, 16 lapis.
// =====================================================================================
// corte ainda durante "tres": os dois ja pararam; sobra ~0.45 s do Teo rindo antes de ele se virar
const cortaDentro = W(7, "três", { borda: "fim", antes: 0.15 });
const viramProLapis = W(10, "olhavam", { antes: 0.3 });
const chegaJanela = W(7, "três", { antes: 0.4 });
// os dois que chegam: andar calmo (escala 0.42 = longe, do outro lado da rua)
const pJanela = { rampaSegundos: 0.3, passoPx: 80, levantarPx: 12, bracosGraus: 6, troncoGraus: 2, quiquePx: 3, quadrilPx: 0 };
const perseguidorJanela = (n, x0, ate, lado, atraso) => ({
  semente: `perseguidor-${n}`, x: x0, y: 712, escala: 0.42, maleta: {},
  caminhadas: trajeto(x0, [{ inicio: W(1, "outro", { antes: 0.1 }), fim: chegaJanela, ate, ...pJanela }], atraso),
  viradas: [
    // anda olhando para onde vai; para e encara a janela antes de "tres"
    { em: 0, para: lado, segundos: 0.01 },
    { em: mais(W(7, "três", { antes: 0.45 }), atraso), para: 0, segundos: 0.25 },
    // os tres viram juntos para o lapis (a direita da janela, na mesa)
    { em: mais(viramProLapis, atraso), para: 1, segundos: 0.25 },
  ],
});
const cena1 = {
  id: "janela", cenario: "quarto",
  fim: W(16, "lápis", { borda: "fim", depois: 0.45 }),
  camera: {
    // A: exatamente o ultimo enquadramento do ep1 (plano da janela, ja no fim da aproximacao)
    de: { x: 835, y: 575, zoom: 2.7 }, para: { x: 838, y: 585, zoom: 2.8 }, deriva: derivaClose, semente: cameraQuarto,
    planos: [
      // B: dentro do quarto, aberto o bastante para ver a janela (os tres) e o Teo juntos
      { em: cortaDentro, de: { x: 610, y: 980, zoom: 1.33 }, para: { x: 614, y: 985, zoom: 1.37 }, deriva: derivaQuarto },
      // inserto na janela: os tres viram a cabeca JUNTOS para o lapis (a piada precisa do close)
      { em: W(10, "olhavam", { antes: 0.55 }), de: { x: 835, y: 585, zoom: 2.7 }, para: { x: 836, y: 590, zoom: 2.75 }, deriva: derivaClose },
      // de volta ao Teo, que segue o olhar deles
      { em: W(14, "lugar", { antes: 0.55 }), de: { x: 614, y: 985, zoom: 1.37 }, para: { x: 618, y: 990, zoom: 1.41 }, deriva: derivaQuarto },
      // C: close no lapis deitado na mesa (o mesmo close do ep1)
      { em: W(16, "lápis", { antes: 0.25 }), de: { x: 920, y: 1405, zoom: 3.3 }, para: { x: 924, y: 1402, zoom: 3.5 }, deriva: derivaClose },
    ],
  },
  mesa, folha, janela,
  // o vulto do ep1 (perseguidor-1, x 805) ja esta la; perseguidor-2 entra pela esquerda, -3 pela direita
  perseguidores: [
    { semente: "perseguidor-1", x: 805, y: 712, escala: 0.42, maleta: {},
      viradas: [{ em: viramProLapis, para: 1, segundos: 0.25 }] },
    // comecam fora do vao (680-980), maleta inclusive; param inteiros dentro dele
    perseguidorJanela(2, 600, 745, 1, ATRASO_P[1]),
    perseguidorJanela(3, 1100, 870, -1, ATRASO_P[2]),
  ],
  maca: { desenho: desenhoMacaPassado, real: realMacaPassada, naMao: { em: -30, deslocamento: { x: 0, y: -SEGURA_Y } }, mordidaEm: -30 },
  lapisMesa: { ...lapisMesaBase, comprimento: 185 },
  teo: {
    ...teoQuarto,
    poses: [
      { em: 0, pose: "segurarMaca" },
      // ve os tres: susto (bracos sobem, a maca vai junto na mao)
      { em: W(8, "E", { antes: 0.3 }), pose: "assustado", mola: "elastica", antecipacao: 0.1, antecipacaoSegundos: 0.1 },
      // segue o olhar deles ate o lapis
      { em: W(14, "lugar", { antes: 0.35 }), pose: "segurarMaca" },
    ],
    // rindo (como no fim do ep1) ate comecar a se virar
    quiques: [{ inicio: 0, fim: W(8, "E", { antes: 0.6 }), cicloSegundos: 0.26, amplitudePx: 5 }],
    sustos: [{ em: W(8, "E", { antes: 0.25 }), intensidade: 0.8 }],
    rosto: rosto(
      [
        { em: 0, olhos: "feliz", sobrancelhas: "levantadas", boca: "aberta" },
        { em: W(8, "E", { antes: 0.6 }), boca: "sorriso" },
        // susto (nao duvida)
        { em: W(8, "E", { antes: 0.4 }), olhos: "arregalado", sobrancelhas: "levantadas", boca: "aberta" },
        { em: W(14, "lugar", { antes: 0.35 }), olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
      ],
      {
        inicial: { x: 0.3, y: 0.1 }, cabecaSegue: 0.5, atrasoCabecaSegundos: 0.12,
        chaves: [
          // antecipacao (desce um pouco para o outro lado) e vira por cima do ombro, para a janela
          { em: W(8, "E", { antes: 0.6 }), x: 0.1, y: 0.25 },
          { em: W(8, "E", { antes: 0.45 }), x: 0.9, y: -0.8 },
          // os tres viram para o lapis; ele segue o olhar deles
          { em: W(14, "lugar", { antes: 0.3 }), x: 0.8, y: 0.7 },
        ],
      },
    ),
  },
  sons: [
    { em: cortaDentro, nome: "risada", nota: "risada curta e abafada do Teo, corta quando ele se vira" },
    { em: W(8, "E", { antes: 0.3 }), nome: "tum", nota: "tum curto e grave quando o Teo ve os tres; resto da cena em silencio tenso" },
  ],
};

// =====================================================================================
// Cena 2 (rua): sai pela porta e anda rapido; os tres atras, no mesmo passo. Ele acelera, eles tambem.
// Depois de "Eles tambem" ele dispara e GANHA DISTANCIA aos poucos (os tres correm mais devagar), ate eles
// ficarem quase saindo do quadro pela esquerda; so entao desacelera com suavidade (o suor continua), olha
// para tras confirmando que estao longe e para junto a parede ("Correr nao adiantava").
// Indices: 17 O, 19 fez, 22 qualquer, 24 sensata, 25 faria, 26 saiu, 28 rapido, 29 Eles, 30 tambem,
// 31 Correr, 32 nao, 33 adiantava.
// =====================================================================================
const acelera = W(28, "rápido", { antes: 0.35 });
const fimCena2 = W(34, "Então", { antes: 0.45 });
// depois de "Eles tambem": ~4.5 s de corrida pura, sem fala (o timestamps tem a pausa antes de "Andar")
const disparam = W(30, "também", { borda: "fim", depois: 0.3 });
// a corrida inteira e UM trecho: acelera (rampa 1.8 s), corre e desacelera (os ultimos 1.8 s) ate parar
const paraNaParede = W(31, "Correr", { antes: 0.1 });
// os tres: correm (mais devagar que ele) ate ele comecar a frear, depois seguem num trote cansado
const tresCansam = W(31, "Correr", { antes: 2.1 });
const X_PARA = 5060; // onde o Teo para (a parede do skate)
// Velocidade e efeitos da fuga: zoom abre com a velocidade, paralaxe da parede e suor (cansaco).
const zoomFuga = { velocidadeLenta: 200, velocidadeRapida: 600, zoomLento: 1.1, zoomRapido: 0.62, suavizarSegundos: 1.2 };
// Suor do Teo (cansaco) na corrida: poucas gotas quando ele dispara, muitas no fim (src/components/efeitos/Suor.tsx)
const suorFuga = {
  semente: "suor-teo-fuga",
  intensidade: [
    { em: disparam, valor: 0 },
    { em: mais(disparam, 0.6), valor: 0.15 },
    { em: mais(paraNaParede, -2.5), valor: 0.7 },
    { em: paraNaParede, valor: 1 },
    { em: fimCena2, valor: 0.8 },
  ],
  porSegundo: 10, vidaSegundos: { min: 0.35, max: 0.55 }, raioPx: { min: 10, max: 16 },
  paraTrasPx: { min: 180, max: 380 }, paraCimaPx: { min: 140, max: 300 }, gravidadePx: 1600,
  giroGraus: { min: 60, max: 220 }, espessuraPx: 4,
};
const cena2 = {
  id: "fuga-casa", cenario: "rua",
  fim: fimCena2,
  camera: {
    // um plano so acompanhando o Teo: x vem dele (a ~1/3 da borda de tras) e o zoom abre aos poucos
    // conforme ele acelera (1.1 andando -> 0.62 correndo); y daqui
    de: { x: 300, y: 1150, zoom: 1.1 },
    deriva, semente: cameraRua, seguir: { ...seguir, maxFracaoAtras: 0.7, zoomVelocidade: zoomFuga },
  },
  rua,
  // porta do tamanho do Teo (~850 px em escala 1.2); a cena abre com ela ja aberta e o Teo
  // na frente do vao escuro (acabou de sair); ela bate sozinha atras dele
  porta: { semente: "porta-teo", x: 300, baseY: 1480, largura: 340, altura: 800,
    abrir: { em: -1, segundos: 0.15 }, fechar: { em: 0.85, segundos: 0.12 }, traco },
  perseguidores: tres((k, a) => ({
    // comecam fora do quadro (a borda esquerda do primeiro plano fica em x ~ -320)
    // e 200 px um do outro (tres pares de pernas iguais, nao um bloco preto). Na corrida eles sao mais
    // lentos que ele: a distancia cresce de ~360 px ate ~950 px (quase saindo do quadro pela esquerda).
    x: -520 - 200 * k,
    caminhadas: trajeto(-520 - 200 * k, [
      // alcancam o Teo (entram pela esquerda antes de ele olhar para tras); passo
      // mais longo que o andar comum porque andam mais depressa que ele aqui
      { inicio: W(17, "O"), fim: acelera, ate: 830 - 200 * k, ...pAndar, passoPx: 60 },
      // aceleram junto com ele
      { inicio: acelera, fim: disparam, ate: 1410 - 210 * k, ...pAndarRapido, emenda: true, rampaSegundos: 1.0 },
      // correm atras dele, perdendo terreno aos poucos
      { inicio: disparam, fim: tresCansam, ate: 3320 - 210 * k, ...pCorrida, passoPx: 85, emenda: true, rampaSegundos: 1.5 },
      // cansados: trote lento (continua depois do corte, na cena 3)
      { inicio: tresCansam, fim: mais(fimCena2, 3.0), ate: 4360 - 210 * k, ...pTrote, emenda: true },
    ], a),
  })),
  teo: {
    ...teoBase, x: 300, y: 1610,
    poses: [{ em: 0, pose: "neutro" }],
    caminhadas: trajeto(300, [
      { inicio: 0.15, fim: acelera, ate: 1130, ...tAndarRapido },
      // emenda: acelera CONTINUAMENTE da caminhada ate andar bem rapido (rampa longa)
      { inicio: acelera, fim: disparam, ate: 1770, ...tAndarMaisRapido, emenda: true, rampaSegundos: 1.0 },
      // depois de "Eles tambem": dispara, corre de verdade ganhando distancia e, so depois, desacelera
      // com suavidade ate parar na parede (um trecho so: acelera, corre e freia na mesma rampa de 1.8 s)
      { inicio: disparam, fim: paraNaParede, ate: X_PARA, ...tCorrida, emenda: true, rampaSegundos: 1.8 },
    ]),
    // pegou o lapis na mesa entre o close e o corte: anda com ele na mao (o que todos querem, visivel)
    lapisNaMao: { em: 0, ...lapisMao(185) },
    // suor: comeca quando ele dispara e aumenta ate o corte
    suor: suorFuga,
    rosto: rosto(
      [
        { em: 0, olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
        { em: W(24, "sensata", { antes: 0.25 }), olhos: "arregalado" },
        { em: W(25, "faria", { antes: 0.15 }), olhos: "aberto" },
        // eles imitam o passo dele: cetico
        { em: W(29, "Eles", { antes: 0.25 }), olhos: "semicerrado", sobrancelhas: "cetica" },
        { em: W(30, "também", { borda: "fim", depois: 0.5 }), olhos: "aberto", sobrancelhas: "preocupadas" },
        // perto do fim da corrida: cansado (de lado, olhando para a frente: a marcha cuida do olhar)
        { em: mais(paraNaParede, -3.2), olhos: "semicerrado", sobrancelhas: "preocupadas", boca: "ofegante" },
        // parado: confere que estao longe (alivio cansado)
        { em: W(32, "não"), olhos: "aberto", sobrancelhas: "preocupadas", boca: "ofegante" },
      ],
      {
        inicial: { x: 0.6, y: 0.1 }, cabecaSegue: 0.8, atrasoCabecaSegundos: 0.1,
        chaves: [
          // olha para tras por cima do ombro
          { em: W(24, "sensata", { antes: 0.4 }), x: -0.95, y: -0.05 },
          { em: W(25, "faria", { antes: 0.15 }), x: 0.6, y: 0.1 },
          { em: W(29, "Eles", { antes: 0.45 }), x: -0.95, y: -0.05 },
          { em: W(30, "também", { borda: "fim", depois: 0.5 }), x: 0.6, y: 0.1 },
          // freando: olha para tras e confere que eles estao longe; volta para a frente (a parede)
          { em: mais(paraNaParede, -1.1), x: -0.95, y: -0.05 },
          { em: W(32, "não", { depois: 0.1 }), x: 0.55, y: 0.2 },
        ],
      },
    ),
  },
  sons: [
    { em: 0, nome: "porta", nota: "porta abre com tranco" },
    { em: 0.85, nome: "porta-batendo", nota: "a porta fecha sozinha atras dele" },
    { em: 0.15, nome: "passos-rapidos", nota: "tenis do Teo, andar rapido, ate o fim da cena" },
    { em: W(17, "O"), nome: "passos-sincronizados", nota: "sapatos duros dos tres em unissono (atrasos 0.05/0.09 s)" },
    { em: acelera, nome: "passos-acelerando", nota: "Teo e os tres aceleram juntos; mesma cadencia" },
    { em: disparam, nome: "passos-acelerando", nota: "o Teo dispara: passos cada vez mais rapidos ate a corrida (cadencia acompanha a velocidade)" },
    { em: disparam, nome: "vento", nota: "vento/deslocamento de ar crescendo com a velocidade, cai quando ele freia (corrida sem fala)" },
    { em: mais(paraNaParede, -1.8), nome: "passos-desacelerando", nota: "o Teo freia: passos cada vez mais lentos ate parar" },
    { em: paraNaParede, nome: "ofegante", nota: "respiracao cansada do Teo, parado na parede" },
  ],
  // efeito de velocidade: a parede passando
  // mais rapido (paralaxe) depois que a porta ja saiu do quadro
  paralaxe: { desde: disparam, fator: 0.6 },
};

// =====================================================================================
// Cena 3 (rua): parado na parede, ele desenha um SKATE (desenho medio-pequeno, o lapis encolhe AO VIVO
// 185 -> 150 enquanto risca); o skate vira real (estalo, sai da parede, cai no chao e quica uma vez), o Teo
// sobe e sai deslizando para a direita. Os tres chegam depois, quando ele ja foi: o contorno fica na parede.
// Indices: 34 Entao, 36 desenhou, 38 skate, 39 Um, 40 pedaco, 42 ponta, 44 lapis, 45 foi, 46 junto.
// =====================================================================================
const riscoSkateIni = W(34, "Então", { antes: 0.1 });
const riscoSkateFim = W(44, "lápis", { antes: 0.1 });
const duracaoSkate = r3(T(44, "lápis").inicio - 0.1 - (T(34, "Então").inicio - 0.1));
const depoisJunto = (s) => W(46, "junto", { borda: "fim", depois: s });
const vidaSkate = depoisJunto(-0.2);
const realSkateEm = depoisJunto(0.1);
const sobeNoSkate = depoisJunto(0.75); // pisa no skate (o skate assentou em +0.75)
const deslizaIni = depoisJunto(1.25);
// skate riscado EM PE na PAREDE (plano 1), logo a direita do Teo, ao alcance do braco (ombro ~ 5127, 1102);
// origem no centro do shape. Ao virar real ele cai girando (-90 -> 0) e deita no chao em chaoX.
const SKATE = { x: 5240, y: 1110, chaoX: 5320, chaoY: 1612 };
const desenhoSkate = {
  semente: "skate-ep2", x: SKATE.x, y: SKATE.y, escala: 0.6, plano: 1,
  risco: { inicio: riscoSkateIni, duracao: duracaoSkate, pausaEntreTracos: 0.12 },
  traco: tracoDesenho,
  // o lapis gasta ao vivo DENTRO do close ("Um pedaco da ponta do lapis"): 185 -> 150 de "Um" ate o fim do risco
  lapis: { ...lapisDesenho, fora: "fica", comprimento: 185, encolherAte: 150, encolherDesde: W(39, "Um"), anguloGraus: -25, afastamento: { x: -80, y: 120 } },
  vida: { em: vidaSkate, ...vidaPadrao, entradaCorSegundos: 0.2 },
  someEm: realSkateEm,
  // o skate sai, o contorno de grafite fica na parede (os tres o encontram)
  contornoFica: true,
};
const pousoSkate = { limite: 0.18, frequencia: 2.8, amortecimento: 6 };
const realSkate = {
  em: realSkateEm, quedaSegundos: 0.35, quique: { alturaPx: 70, segundos: 0.3 }, giroGraus: -90,
  pouso: pousoSkate, chao: { x: SKATE.chaoX, y: SKATE.chaoY },
};
const cena3 = {
  id: "skate", cenario: "rua",
  fim: W(47, "Na", { antes: 0.45 }),
  camera: {
    // A: o Teo na parede e o desenho inteiro
    de: { x: 5150, y: 1150, zoom: 1.3 }, para: { x: 5160, y: 1140, zoom: 1.36 }, deriva, semente: cameraRua,
    planos: [
      // B: close do lapis riscando a roda da frente e encolhendo ate 150 ("Um pedaco da ponta do lapis foi junto")
      { em: W(39, "Um", { antes: 0.15 }), de: { x: 5335, y: 1110, zoom: 2.9 }, para: { x: 5337, y: 1106, zoom: 3.05 }, deriva: derivaClose },
      // C: aberto na parede: a magia, o skate cai e quica, ele sobe e sai pela direita; os tres chegam tarde
      { em: depoisJunto(-0.35), de: { x: 5190, y: 1150, zoom: 1.0 }, para: { x: 5195, y: 1150, zoom: 0.98 } },
    ],
  },
  rua,
  desenhos: [{ nome: "skateEmPe", config: desenhoSkate, maoDoTeo: true }],
  skate: { desenho: desenhoSkate, real: realSkate, monta: { em: deslizaIni } },
  perseguidores: tres((k, a) => ({
    // vem de longe (fora de quadro ate ele sair deslizando) e chegam a parede depois que ele foi
    x: 2500 - 190 * k,
    caminhadas: trajeto(2500 - 190 * k, [
      { inicio: -0.2, fim: W(47, "Na", { antes: 0.45 }), ate: 5050 - 190 * k, ...pTrote, passoPx: 60 },
    ], a),
    // param e olham o contorno na parede
    viradas: [{ em: 0, para: 0.8, segundos: 0.01 }, { em: mais(W(47, "Na", { antes: 0.6 }), a), para: 0.2, segundos: 0.25 }],
  })),
  teo: {
    ...teoBase, x: X_PARA, y: 1610,
    poses: [
      { em: 0, pose: "neutro" },
      // sobe no skate (os pes vao ao topo do shape)
      { em: mais(sobeNoSkate, 0.25), pose: "skate", antecipacao: 0.15, antecipacaoSegundos: 0.12 },
    ],
    caminhadas: trajeto(X_PARA, [
      // um passo largo ate o skate
      { inicio: sobeNoSkate, fim: mais(sobeNoSkate, 0.35), ate: SKATE.chaoX, ...tPassoCurto },
      // desliza para a direita, ganhando velocidade, e sai do quadro (passa do corte)
      { inicio: deslizaIni, fim: W(47, "Na", { depois: 0.5 }), ate: SKATE.chaoX + 3200, ...tSkate, rampaSegundos: 0.6 },
    ]),
    sustos: [{ em: mais(vidaSkate, 0.05), intensidade: 0.5 }, { em: mais(realSkateEm, 0.35), intensidade: 0.3 }],
    lapisNaMao: {
      em: 0, ...lapisMao(185),
      // a cena desenha o lapis riscando; ele volta a mao menor
      pausas: [{ de: riscoSkateIni, ate: riscoSkateFim }],
      trocas: [troca(riscoSkateFim, 150)],
    },
    // ainda suando um pouco quando comeca a riscar
    suor: { ...suorFuga, semente: "suor-teo-skate", intensidade: [{ em: 0, valor: 0.5 }, { em: mais(riscoSkateIni, 1.2), valor: 0 }] },
    rosto: rosto(
      [
        { em: 0, olhos: "aberto", sobrancelhas: "preocupadas", boca: "ofegante" },
        // concentrado desenhando
        { em: mais(riscoSkateIni, 0.2), olhos: "semicerrado", sobrancelhas: "franzidas", boca: "tensa" },
        // a magia
        { em: vidaSkate, olhos: "arregalado", sobrancelhas: "levantadas", boca: "aberta" },
        // o skate assentou: alivio
        { em: mais(realSkateEm, 0.7), olhos: "aberto", sobrancelhas: "levantadas", boca: "sorriso" },
        // em cima do skate: decidido, olhos abertos para a frente (de perfil)
        { em: mais(sobeNoSkate, 0.3), olhos: "aberto", sobrancelhas: "franzidas", boca: "sorriso" },
      ],
      {
        inicial: { x: 0.55, y: 0.2 }, cabecaSegue: 0.8, atrasoCabecaSegundos: 0.1,
        chaves: [
          // acompanha o risco (shape, roda de tras, roda da frente)
          { em: riscoSkateIni, x: 0.5, y: 0.3 },
          { em: W(39, "Um"), x: 0.75, y: 0.35 },
          // a magia e a queda
          { em: vidaSkate, x: 0.6, y: 0.2 },
          { em: realSkateEm, x: 0.45, y: 0.75 },
          // em cima: de perfil, olhando para a frente (direita)
          { em: mais(sobeNoSkate, 0.3), x: 0.95, y: 0 },
        ],
      },
    ),
  },
  sons: [
    { em: 0, nome: "ofegante", nota: "o Teo ainda recuperando o folego" },
    { em: riscoSkateIni, nome: "lapis-riscando", nota: `risco medio (${duracaoSkate} s), com pausas entre tracos` },
    { em: riscoSkateFim, nome: "tic", nota: "fim do risco: o lapis chega a 150" },
    { em: vidaSkate, nome: "estalo", nota: "o vermelho entra, a linha ferve" },
    { em: realSkateEm, nome: "pop", nota: "o skate sai da parede" },
    { em: mais(realSkateEm, 0.35), nome: "toc", nota: "o skate bate no chao" },
    { em: mais(realSkateEm, 0.65), nome: "toc", nota: "quica e assenta (mais fraco)" },
    { em: deslizaIni, nome: "rodinhas", nota: "rodinhas do skate na calcada, afastando para a direita" },
    { em: W(47, "Na", { antes: 1.4 }), nome: "passos-trote", nota: "os tres chegam cansados e param na parede" },
  ],
};

// =====================================================================================
// Cena 4 (rua): a rua termina num muro baixo de obra. Ele chega de skate e desce, olha para tras, desenha
// uma CASCA DE BANANA pequena (150 -> 140) no caminho; o primeiro escorrega e os outros caem em cadeia
// (~1.4 s). Indices: 47 Na, 48 segunda, 49 vez, 51 pensou, 52 ainda, 53 menor, 54 Uma, 57 banana,
// 58 Funcionou, 59 Ate, 60 demais.
// =====================================================================================
const freia = W(47, "Na", { antes: 0.15 });
const riscoBananaIni = W(54, "Uma", { antes: 0.55 });
const riscoBananaFim = W(57, "banana", { antes: 0.12 });
const duracaoBanana = r3(T(57, "banana").inicio - 0.12 - (T(54, "Uma").inicio - 0.55));
const BANANA = { x: 6300, y: 1640 }; // base da casca: na calcada, NA FRENTE (perto da camera) e a DIREITA do Teo agachado (a mao alcanca sem cruzar o corpo) // no chao, logo a frente e a esquerda dos pes do Teo (no caminho dos tres)
const desenhoBanana = {
  semente: "banana-ep2", x: BANANA.x, y: BANANA.y, escala: 0.7, plano: 1,
  risco: { inicio: riscoBananaIni, duracao: duracaoBanana, pausaEntreTracos: 0.08 },
  traco: tracoDesenho,
  // o Teo agachado alcanca o chao a esquerda do pe com a mao direita da tela: pegada acima e a direita
  lapis: { ...lapisDesenho, fora: "fica", comprimento: 150, encolherAte: 140, anguloGraus: 35, entradaSegundos: 0.25, levantarPx: 30, afastamento: { x: 80, y: -200 } },
  // sem vermelho magico: logo depois do risco ela vira casca REAL e AMARELA (aprovacao 4), com um estalo
  someEm: W(57, "banana", { antes: 0.02 }),
};
const bananaReal = {
  desenho: desenhoBanana,
  real: { em: W(57, "banana", { antes: 0.02 }), pulo: { alturaPx: 40, segundos: 0.25 }, estalo: { limite: 0.16, frequencia: 2.8, amortecimento: 6 } },
};
const pausaBanana = { de: mais(riscoBananaIni, -0.25), ate: mais(riscoBananaFim, 0.25) };
// o skate ja e real (saiu da parede na cena 3): instantes no passado; ele chega deslizando
const X_TEO4 = 6800; // onde o skate para (a roda da frente quase no muro); o Teo desce e volta uns passos para a esquerda
const skateChegando = {
  desenho: { ...desenhoSkate, risco: { inicio: -40, duracao: duracaoSkate, pausaEntreTracos: 0.12 }, vida: { em: -31, ...vidaPadrao }, someEm: -30 },
  real: { ...realSkate, em: -30, chao: { x: X_TEO4 - 900, y: SKATE.chaoY } },
  // anda com o Teo desde antes da cena e para quando ele desce; depois da casca ele volta, sobe de novo e
  // desliza ate o muro
  monta: [
    { em: -1.2, desceEm: W(48, "segunda", { antes: 0.15 }) },
    { em: W(57, "banana", { borda: "fim", depois: 0.95 }), desceEm: W(57, "banana", { borda: "fim", depois: 2.3 }) },
  ],
};
// Queda em cadeia, como dominos: os tres correm na faixa da FRENTE da calcada (a da casca, y 1650) e
// sao desenhados por cima do Teo. O primeiro pisa na casca e escorrega (os pes vao para a frente, as
// pernas chutam) caindo de costas em cima do segundo, que cai em cima do terceiro; o ultimo deita no
// chao e os outros ficam inclinados, apoiados um no outro (dominos caidos). Cada um chega ao seu ponto
// no instante em que o da frente encosta nele.
const Y_P4 = 1650;
const ESPACO_P4 = 220;
const X_QUEDA = BANANA.x - 10; // os pes do primeiro em cima da casca
const q0 = W(58, "Funcionou", { antes: 1.45 });
const quedaEm = [q0, mais(q0, 0.3), mais(q0, 0.6)];
const assenta = (s) => mais(q0, 0.6 + s);
const pousoQueda = { limite: 0.1, frequencia: 3, amortecimento: 7 };
const quedas = [
  {
    chaves: [{ em: quedaEm[0], graus: 0 }, { em: quedaEm[1], graus: -24 }, { em: assenta(0.35), graus: -62 }],
    escorrega: { px: 90, chuteGraus: 40, segundos: 0.3 },
    pouso: pousoQueda,
  },
  { chaves: [{ em: quedaEm[1], graus: 0 }, { em: quedaEm[2], graus: -24 }, { em: assenta(0.4), graus: -71 }], pouso: pousoQueda },
  { chaves: [{ em: quedaEm[2], graus: 0 }, { em: assenta(0.45), graus: -88 }], pouso: pousoQueda },
];
// chapeus: o do primeiro vai parar nos pes do Teo (de cabeca para baixo); os outros voam para tras
const chapeus = [
  { em: mais(quedaEm[0], 0.08), dx: 100, alturaPx: 560, segundos: 1.1, voltas: 1.5, chaoDy: 40 }, // cai ao lado da casca, a esquerda dos pes do Teo
  { em: mais(quedaEm[1], 0.1), dx: -330, alturaPx: 170, segundos: 0.8, voltas: 1, chaoDy: 60 },
  { em: mais(quedaEm[2], 0.1), dx: -380, alturaPx: 130, segundos: 0.7, voltas: 1, chaoDy: 30 },
];
// maletas: escapam da mao, caem deitadas e a tampa abre de costas para a camera (dentro nunca aparece)
const maletas = [
  // caem no chao da FRENTE, junto ao meio-fio (desenhadas por cima da pilha), espalhadas
  { solta: { em: mais(quedaEm[0], 0.05), dx: 60, alturaPx: 260, segundos: 0.55, voltas: 1, chaoDy: 60 } },
  { solta: { em: mais(quedaEm[1], 0.05), dx: -120, alturaPx: 300, segundos: 0.6, voltas: 1.25, chaoDy: 70 } },
  { solta: { em: mais(quedaEm[2], 0.05), dx: -230, alturaPx: 240, segundos: 0.55, voltas: 1, chaoDy: 55 } },
].map((m, k) => ({ ...m, abreEm: mais(m.solta.em, m.solta.segundos + 0.12 + 0.08 * k), abrirSegundos: 0.18 }));
const X0_P4 = 4200; // longe o bastante para ficarem fora do close da casca
const cena4 = {
  id: "casca-de-banana", cenario: "rua",
  fim: W(60, "demais", { borda: "fim", depois: 1.0 }),
  camera: {
    // A: o skate freia perto do muro, ele desce e olha para tras
    de: { x: 6500, y: 1000, zoom: 1.2 }, para: { x: 6480, y: 1000, zoom: 1.25 }, deriva, semente: cameraRua,
    planos: [
      // B: os tres vindo correndo, em fila
      { em: W(49, "vez", { antes: 0.1 }), de: { x: 4600, y: 1000, zoom: 1.15 }, para: { x: 5200, y: 1000, zoom: 1.15 }, curva: "linear" },
      // C: close da casca sendo riscada ("pensou ainda menor"), o lapis 150 -> 140, a magia
      // o Teo agachado inteiro e a casca no chao da frente, a direita dele
      { em: W(53, "menor"), de: { x: BANANA.x - 60, y: 1380, zoom: 1.6 }, para: { x: BANANA.x - 58, y: 1385, zoom: 1.7 }, deriva: derivaClose },
      // D: plano aberto: o Teo sai correndo pela direita, os tres chegam e caem em cadeia; a camera fica com
      // eles e aproxima devagar da pilha ("Funcionou. Ate demais.")
      { em: W(57, "banana", { borda: "fim" }), de: { x: 6090, y: 1010, zoom: 0.84 }, para: { x: 5980, y: 1060, zoom: 0.98 } },
      // E: o Teo parado de skate na frente do muro de obra (a rua acabou): olha o muro e corta para o beco
      { em: W(60, "demais", { borda: "fim", antes: 0.05 }), de: { x: 7230, y: 1080, zoom: 1.1 }, para: { x: 7240, y: 1070, zoom: 1.16 } },
    ],
  },
  rua,
  // a rua termina num muro baixo de obra atravessado na calcada: ele foge de skate ate ele
  muros: [{ semente: "muro-obra-ep2", x: 7360, largura: 420, baseY: 1700, altura: 364, traco }],
  skate: skateChegando,
  desenhos: [{ nome: "cascaBanana", config: desenhoBanana, maoDoTeo: true, naFrente: true }],
  // o primeiro pisa: a casca escapa do pe e voa para a frente, girando
  bananas: [{ ...bananaReal, chutada: { em: mais(quedaEm[0], 0.03), dx: 200, alturaPx: 150, segundos: 0.5, voltas: 1, chaoDy: 30 } }],
  perseguidores: tres((k, a) => ({
    x: X0_P4 - ESPACO_P4 * k, y: Y_P4, naFrente: true,
    // B: vem correndo em fila (fora de quadro no close da casca) e cada um chega ao seu ponto no instante
    // da sua queda
    caminhadas: [
      { inicio: mais(W(49, "vez", { antes: 0.45 }), a), fim: quedaEm[k], deX: 0, paraX: X_QUEDA - X0_P4, ...pCorrida },
    ],
    queda: quedas[k],
    chapeuVoa: chapeus[k],
    maleta: maletas[k],
  })),
  teo: {
    ...teoBase, x: X_TEO4, y: 1610,
    poses: [
      { em: 0, pose: "skate" },
      { em: W(48, "segunda", { antes: 0.2 }), pose: "neutro", antecipacao: 0.1, antecipacaoSegundos: 0.1 },
      { em: W(53, "menor", { antes: 0.35 }), pose: "agachadoDesenha", antecipacao: 0.08, antecipacaoSegundos: 0.1 },
      // levanta, corre ate o skate e sobe nele
      { em: W(57, "banana", { borda: "fim", antes: 0.15 }), pose: "neutro" },
      { em: W(57, "banana", { borda: "fim", depois: 0.85 }), pose: "skate", antecipacao: 0.1, antecipacaoSegundos: 0.08 },
    ],
    // agachado riscando: os dois joelhos para a esquerda (a casca, a direita, fica a vista)
    joelhosLado: [{ de: W(53, "menor", { antes: 0.35 }), ate: W(57, "banana", { borda: "fim", antes: 0.15 }), lado: -1 }],
    caminhadas: [
      // chega deslizando de skate e freia
      { inicio: -1.2, fim: freia, deX: -900, paraX: 0, ...tSkate, rampaSegundos: 0.5 },
      // desce do skate para a esquerda
      { inicio: W(48, "segunda", { antes: 0.15 }), fim: W(53, "menor", { antes: 0.4 }), deX: 0, paraX: -670, ...tAndarRapido },
      // desenhou a casca e SAI CORRENDO ate o skate (passa por tras da casca), sobe e desliza ate o muro
      // (sai do quadro); a camera fica nos tres
      { inicio: W(57, "banana", { borda: "fim" }), fim: W(57, "banana", { borda: "fim", depois: 0.85 }), deX: -670, paraX: 0, ...tCorrida, rampaSegundos: 0.25 },
      { inicio: W(57, "banana", { borda: "fim", depois: 0.95 }), fim: W(57, "banana", { borda: "fim", depois: 2.3 }), deX: 0, paraX: 440, ...tSkate, rampaSegundos: 0.4 },
    ],
    sustos: [
      { em: W(47, "Na", { antes: 0.12 }), intensidade: 0.5 },
    ],
    lapisNaMao: {
      em: 0, ...lapisMao(150),
      pausas: [pausaBanana],
      trocas: [troca(pausaBanana.ate, 140)],
    },
    rosto: rosto(
      [
        { em: 0, olhos: "feliz", sobrancelhas: "levantadas", boca: "sorriso" },
        // o muro
        { em: W(47, "Na", { antes: 0.2 }), olhos: "aberto", sobrancelhas: "levantadas", boca: "fechada" },
        // ve os tres vindo
        { em: W(49, "vez", { antes: 0.3 }), olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
        // "pensou pequeno": decide
        { em: W(51, "pensou", { antes: 0.3 }), olhos: "semicerrado", sobrancelhas: "franzidas", boca: "tensa" },
        // foge
        { em: W(57, "banana", { borda: "fim", antes: 0.15 }), olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
        // parado no muro: e agora?
        { em: W(60, "demais", { borda: "fim", antes: 0.2 }), olhos: "arregalado", sobrancelhas: "preocupadas", boca: "tensa" },
      ],
      {
        inicial: { x: 0.7, y: 0.1 }, cabecaSegue: 0.5, atrasoCabecaSegundos: 0.1,
        chaves: [
          { em: W(47, "Na", { antes: 0.3 }), x: 0.85, y: -0.1 },           // o muro
          { em: W(49, "vez", { antes: 0.4 }), x: -0.95, y: -0.05 },        // os tres vindo
          { em: W(53, "menor", { antes: 0.2 }), x: 0.45, y: 0.85 },      // o chao onde vai riscar
          { em: W(57, "banana", { borda: "fim", antes: 0.1 }), x: -0.9, y: 0.1 },   // olha os tres vindo
          { em: W(57, "banana", { borda: "fim", depois: 0.3 }), x: 0.9, y: 0 },     // e corre olhando para a frente
          { em: W(60, "demais", { borda: "fim", antes: 0.3 }), x: 0.85, y: -0.3 }, // o muro
          { em: W(60, "demais", { borda: "fim", depois: 0.45 }), x: -0.9, y: 0 },  // olha para tras (eles)
        ],
      },
    ),
  },
  sons: [
    { em: W(47, "Na", { antes: 0.45 }), nome: "rodinhas-freando", nota: "o skate freia (ve os tres vindo)" },
    { em: riscoBananaIni, nome: "lapis-riscando", nota: `curto (${duracaoBanana} s)` },
    { em: W(57, "banana", { antes: 0.02 }), nome: "estalo", nota: "a casca vira real e amarela (pulinho)" },
    { em: W(57, "banana", { borda: "fim" }), nome: "passos-corrida", nota: "o Teo corre de volta ao skate" },
    { em: W(57, "banana", { borda: "fim", depois: 0.95 }), nome: "rodinhas", nota: "sobe no skate e foge ate o muro (sai do quadro)" },
    { em: quedaEm[0], nome: "pisao" },
    { em: mais(quedaEm[0], 0.05), nome: "escorregao" },
    ...quedaEm.map((q, k) => ({ em: mais(q, 0.4), nome: "baque", nota: `queda do perseguidor-${k + 1}` })),
    ...quedaEm.map((q, k) => ({ em: mais(q, 0.2), nome: "maleta-abre", nota: `clique da maleta do perseguidor-${k + 1}` })),
    { em: mais(quedaEm[0], 0.3), nome: "chapeu-rolando", nota: "chapeu do primeiro sobe alto e cai de boca para baixo ao lado da casca (1.1 s)" },
  ],
};

// =====================================================================================
// Cena 5 (beco): entra correndo, da de cara com a parede do fundo; os tres (um sem chapeu) chegam
// devagar e param; close do lapis "pela metade" (140); ele decide e levanta o lapis: preto.
// Indices: 61 So, 62 que, 65 nao, 68 onde, 69 correr | 70 E, 73 estava, 75 metade.
// =====================================================================================
const depoisMetade = (s) => W(75, "metade", { borda: "fim", depois: s });
// Vista de lado, como a rua: a parede comprida do beco inteira de tijolos ao fundo e, a direita, a parede
// que fecha o beco em perspectiva (o Teo fica de costas para ela).
const beco = {
  semente: "beco-ep2", paredeBaseY: 1480, topoY: -260, esquerda: -1300, fundoX: 900, fundoProfundidadePx: 1500,
  fuga: { x: 480, y: 1080 },
  tijolo: { larguraPx: 92, alturaPx: 44 }, canoX: 60,
  traco,
  tracoTijolo: { pressao: { espessura: 4, pontas: 0.4, variacao: 0.15 }, irregularidade: { amplitude: 1, ondaPx: 70 } },
};
// Os tres entram em formacao, cada um numa faixa do chao, e fecham o cerco: os dos lados (faixa do fundo e
// da frente) chegam mais perto; o do meio, sem chapeu (perdeu na queda), para um pouco atras.
const faixasBeco = [{ y: 1600, ate: 270 }, { y: 1530, ate: 480 }, { y: 1690, ate: 60 }];
const cena5 = {
  id: "beco", cenario: "beco",
  fim: depoisMetade(2.6),
  camera: {
    // A: plano aberto do beco (ele entra correndo pela esquerda e da de cara com a parede), aproximacao
    // lenta enquanto os tres entram devagar pela esquerda
    de: { x: 360, y: 1010, zoom: 0.8 }, para: { x: 450, y: 1030, zoom: 0.92 }, deriva, semente: "camera-beco-ep2",
    planos: [
      // B: close do lapis na mao: pela metade
      { em: W(70, "E", { antes: 0.2 }), de: { x: 870, y: 950, zoom: 2.4 }, para: { x: 872, y: 945, zoom: 2.55 }, deriva: derivaClose }, // os dois olhos e o lapis
      // C: Teo decide (parede, lapis, eles); levanta o lapis -> preto
      { em: depoisMetade(0.2), de: { x: 480, y: 1040, zoom: 0.98 }, para: { x: 510, y: 1025, zoom: 1.06 } },
    ],
  },
  beco,
  perseguidores: tres((k, a) => ({
    x: -420 - 60 * k, y: faixasBeco[k].y,
    // o primeiro perdeu o chapeu na queda (ficou nos pes do Teo na cena 4)
    chapeu: k !== 0,
    caminhadas: trajeto(-420 - 60 * k, [
      { inicio: W(61, "Só", { antes: 0.6 }), fim: W(70, "E", { antes: 0.7 }), ate: faixasBeco[k].ate, ...pLento },
    ], a),
  })),
  pretoEm: depoisMetade(2.0),
  teo: {
    ...teoBase, x: -380, y: 1610,
    poses: [
      { em: 0, pose: "neutro" },
      { em: W(69, "correr", { antes: 0.55 }), pose: "encurralado", antecipacao: 0.08, antecipacaoSegundos: 0.1 },
      { em: W(69, "correr", { borda: "fim", depois: 0.4 }), pose: "examinaObjeto" },
      // depois do close o lapis desce para a altura do peito enquanto ele olha parede, lapis e eles
      { em: depoisMetade(0.15), pose: "examinaPerto" },
      // decide: levanta o lapis bem alto, para a parede (o corte para preto vem no meio do gesto)
      { em: depoisMetade(1.7), pose: "levantaMao", antecipacao: 0.15, antecipacaoSegundos: 0.1 },
    ],
    caminhadas: trajeto(-380, [
      { inicio: -0.25, fim: W(61, "Só", { antes: 1.05 }), ate: 680, ...tCorrida, rampaSegundos: 0.2 },
      // recua ate quase encostar na parede
      { inicio: W(69, "correr", { antes: 0.55 }), fim: W(69, "correr", { antes: 0.15 }), ate: 720, ...tPassoCurto },
    ]),
    // da de cara com a parede
    sustos: [{ em: W(61, "Só", { antes: 1.0 }), intensidade: 1.0 }],
    // o lapis fica firme na mao no close (sem girar: o giro era pela ponta e o lapis saia do punho)
    lapisNaMao: { em: 0, ...lapisMao(140) },
    rosto: rosto(
      [
        { em: 0, olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
        { em: W(61, "Só", { antes: 1.1 }), olhos: "arregalado", sobrancelhas: "levantadas", boca: "aberta" },
        { em: W(61, "Só", { antes: 0.5 }), olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
        // decidindo
        { em: depoisMetade(1.45), olhos: "semicerrado", sobrancelhas: "franzidas", boca: "tensa" },
      ],
      {
        inicial: { x: 0.7, y: 0 }, cabecaSegue: 0.5, atrasoCabecaSegundos: 0.1,
        chaves: [
          { em: W(61, "Só", { antes: 1.0 }), x: 0.85, y: -0.55 },      // a parede, alta
          { em: W(62, "que", { antes: 0.3 }), x: -0.95, y: 0 },        // ouve os passos: eles
          { em: W(65, "não", { antes: 0.35 }), x: 0.85, y: -0.6 },     // a parede de novo
          { em: W(68, "onde", { antes: 0.35 }), x: -0.95, y: 0.05 },   // eles
          { em: W(69, "correr", { borda: "fim", depois: 0.4 }), x: 0.55, y: -0.25 }, // o lapis
          { em: depoisMetade(0.3), x: 0.85, y: -0.45 },  // parede
          { em: depoisMetade(0.75), x: 0.55, y: -0.25 }, // lapis
          { em: depoisMetade(1.15), x: -0.95, y: 0 },    // eles
          { em: depoisMetade(1.6), x: 0.8, y: -0.5 },    // parede: decidiu
        ],
      },
    ),
  },
  sons: [
    { em: 0, nome: "passos-corrida", nota: "o Teo entra correndo no beco" },
    { em: W(61, "Só", { antes: 1.0 }), nome: "freada", nota: "tenis arrastando: para colado na parede" },
    { em: W(62, "que", { antes: 0.5 }), nome: "passos-lentos", nota: "os tres em unissono (atrasos 0.05/0.09 s), cerca de 1 passo/s, ate \"E\" -0.7; depois silencio" },
    { em: depoisMetade(2.55), nome: "tic", nota: "a ponta do lapis toca a parede, no ultimo quadro (tela ja preta)" },
  ],
};

// =====================================================================================
// Cena 6: vinheta final, a mesma do ep1 (cena7 do gerador do ep1). Unica mudanca: o lapis entra com o
// comprimento em que o episodio 2 termina (140; no ep1 era 185, tambem por continuidade).
// =====================================================================================
const VINHETA_LIGADA = true;
const TEO_NA_VINHETA = true;
const FONTE_VINHETA = "baloo2";
const LAPIS_FIM_EP = 140; // termina "pela metade" (beco), como no ep1 a vinheta usa o comprimento do fim
const cena6 = {
  id: "vinheta", cenario: "vinheta", ativa: VINHETA_LIGADA,
  duracaoSegundos: 4.0,
  camera: { de: { x: 540, y: 960, zoom: 1 }, deriva: { amplitudePx: 3, grausMax: 0.1, cicloSegundos: 6 }, semente: "camera-vinheta" },
  vinheta: {
    semente: "vinheta",
    titulo: {
      fonte: FONTE_VINHETA, x: 540, y: 960, larguraPx: 960, corpoMaxPx: 320,
      mao: { inclinacaoGraus: 4, deslocamentoPx: 7 },
      inicio: 0.25, intervaloSegundos: 0.17,
      mola: { damping: 9, stiffness: 200, mass: 0.6 },
      estalo: { intensidade: 0.25, frequencia: 3, amortecimento: 6 },
    },
    tracinhos: { em: 1.7, intervaloSegundos: 0.07, angulosGraus: [-135, -90, -45],
      centro: { x: 0, y: -0.78 }, raio: 0.22, comprimento: 0.3, espessura: 0.07,
      mola: { damping: 8, stiffness: 260, mass: 0.5 } },
    sublinhado: { abaixo: 0.34, sobraPx: -30, curvaPx: -18, espessuraMeioPx: 20, espessuraPontasPx: 6,
      risco: { inicio: 1.85, duracao: 0.4 } },
    lapis: { comprimento: LAPIS_FIM_EP, escala: 1.0, anguloGraus: 24, balancoGraus: 3,
      entraDe: { x: 1180, y: 700 }, saiPara: { x: -240, y: 1250 }, entradaSegundos: 0.25,
      abaixo: 0.1, rabiscoPx: 14, levantarPx: 120 },
    mostrarTeo: TEO_NA_VINHETA,
    teo: {
      ...teoBase, marcha: marchaAntiga, x: 1370, y: 2120, // vinheta: ciclo antigo (igual ao que ja estava)
      molaAcompanhamento: "rapida",
      poses: [
        { em: 0, pose: "neutro" },
        { em: 2.4, pose: "apontaCima" },
      ],
      caminhadas: [{ inicio: 1.6, fim: 2.4, deX: 0, paraX: -580, rampaSegundos: 0.3,
        passoPx: 40, levantarPx: 14, bracosGraus: 20, troncoGraus: 2, quiquePx: 5, quadrilPx: 4 }],
      rosto: {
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

const sb = { fps: 30, largura: 1080, altura: 1920, cenas: [cena1, cena2, cena3, cena4, cena5, cena6] };
fs.writeFileSync(process.argv[2], JSON.stringify(sb, null, 2));
